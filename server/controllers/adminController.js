const User        = require('../models/User');
const Item        = require('../models/Item');
const Transaction = require('../models/Transaction');
const Report      = require('../models/Report');

/* ──────────────────────────────────────────────────────────────────
   GET /api/admin/stats
   Site-wide overview numbers
────────────────────────────────────────────────────────────────── */
const getStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalItems,
      activeItems,
      totalTransactions,
      pendingTransactions,
      boughtTransactions,
      borrowedTransactions,
      totalReports,
      blockedUsers,
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ isAvailable: true }),
      Transaction.countDocuments(),
      Transaction.countDocuments({ status: 'pending' }),
      Transaction.countDocuments({ type: 'bought' }),
      Transaction.countDocuments({ type: 'borrowed' }),
      Report.countDocuments(),
      User.countDocuments({ isBlocked: true }),
    ]);

    // Profit: sum prices for active/completed transactions
    const profitAgg = await Transaction.aggregate([
      { $match: { status: { $in: ['active', 'completed'] } } },
      {
        $group: {
          _id:          '$type',
          totalRevenue: { $sum: '$price' },
        },
      },
    ]);

    const revenueFromSales = profitAgg.find(p => p._id === 'bought')?.totalRevenue || 0;
    const revenueFromRent  = profitAgg.find(p => p._id === 'borrowed')?.totalRevenue || 0;
    const totalRevenue     = revenueFromSales + revenueFromRent;

    // Monthly revenue trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Transaction.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, status: { $in: ['active', 'completed'] } } },
      {
        $group: {
          _id:     { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$price' },
          count:   { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      users:        { total: totalUsers, blocked: blockedUsers },
      items:        { total: totalItems, active: activeItems },
      transactions: {
        total:    totalTransactions,
        pending:  pendingTransactions,
        bought:   boughtTransactions,
        borrowed: borrowedTransactions,
      },
      revenue: {
        total:       totalRevenue,
        fromSales:   revenueFromSales,
        fromRent:    revenueFromRent,
        monthlyTrend: monthlyRevenue,
      },
      reports: { total: totalReports },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ──────────────────────────────────────────────────────────────────
   GET /api/admin/items
   All items on the platform
────────────────────────────────────────────────────────────────── */
const getAllItems = async (req, res) => {
  try {
    const { category, status, available, search } = req.query;
    const query = {};
    if (category)  query.category    = category;
    if (status)    query.status      = status;
    if (available !== undefined) query.isAvailable = available === 'true';
    if (search)    query.$text       = { $search: search };

    const items = await Item.find(query)
      .populate('owner', 'name email department university phone')
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ──────────────────────────────────────────────────────────────────
   GET /api/admin/transactions
   All transactions, filterable
────────────────────────────────────────────────────────────────── */
const getAllTransactions = async (req, res) => {
  try {
    const { type, status } = req.query;
    const query = {};
    if (type   && ['bought', 'borrowed'].includes(type))                         query.type   = type;
    if (status && ['pending','active','completed','returned','rejected'].includes(status)) query.status = status;

    const transactions = await Transaction.find(query)
      .populate('item',   'title imageUrl images category salePrice rentPrice price status')
      .populate('buyer',  'name email department phone')
      .populate('seller', 'name email department phone')
      .sort({ createdAt: -1 })
      .limit(500);

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ──────────────────────────────────────────────────────────────────
   GET /api/admin/users
   All users with report count
────────────────────────────────────────────────────────────────── */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });

    // Attach report counts
    const reportCounts = await Report.aggregate([
      { $group: { _id: '$reportedUser', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    reportCounts.forEach(r => { countMap[r._id.toString()] = r.count; });

    const result = users.map(u => ({
      ...u.toObject(),
      reportCount: countMap[u._id.toString()] || 0,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ──────────────────────────────────────────────────────────────────
   PUT /api/admin/users/:id/block
────────────────────────────────────────────────────────────────── */
const blockUser = async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // 1. Block the account
    user.isBlocked     = true;
    user.blockedReason = reason || 'Blocked by admin';
    await user.save();

    // 2. Remove all their listings from PassItDown
    //    (mark every item they own as unavailable — covers sale, rent, both)
    const itemResult = await Item.updateMany(
      { owner: user._id },
      { $set: { isAvailable: false } }
    );

    // 3. Reject all pending transactions where they are the seller
    //    (buyers will see status change to "rejected" in their inventory)
    const txResult = await Transaction.updateMany(
      { seller: user._id, status: 'pending' },
      { $set: { status: 'rejected' } }
    );

    res.json({
      message:          'User blocked successfully',
      user,
      listingsRemoved:  itemResult.modifiedCount,
      pendingCancelled: txResult.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ──────────────────────────────────────────────────────────────────
   PUT /api/admin/users/:id/unblock
────────────────────────────────────────────────────────────────── */
const unblockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isBlocked     = false;
    user.blockedReason = '';
    await user.save();

    res.json({ message: 'User unblocked successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ──────────────────────────────────────────────────────────────────
   GET /api/admin/reports
   All reports
────────────────────────────────────────────────────────────────── */
const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find({})
      .populate('reporter',     'name email department')
      .populate('reportedUser', 'name email department isBlocked')
      .populate('transaction',  'type price status')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ──────────────────────────────────────────────────────────────────
   GET /api/admin/reports/user/:userId
   Reports against a specific user
────────────────────────────────────────────────────────────────── */
const getReportsForUser = async (req, res) => {
  try {
    const reports = await Report.find({ reportedUser: req.params.userId })
      .populate('reporter',    'name email department')
      .populate('transaction', 'type price status')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStats,
  getAllItems,
  getAllTransactions,
  getAllUsers,
  blockUser,
  unblockUser,
  getAllReports,
  getReportsForUser,
};
