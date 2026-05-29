const Transaction = require('../models/Transaction');
const Item        = require('../models/Item');
const Report      = require('../models/Report');

/**
 * @desc    Get current user's inventory (items they bought or borrowed)
 * @route   GET /api/transactions/inventory
 * @access  Private
 */
const getInventory = async (req, res) => {
  try {
    const { type } = req.query; // 'bought' | 'borrowed'
    const query = { buyer: req.user._id };
    if (type && ['bought', 'borrowed'].includes(type)) {
      query.type = type;
    }
    const transactions = await Transaction.find(query)
      .populate('item', 'title description imageUrl images category price salePrice rentPrice status')
      .populate('seller', 'name department email phone')
      .sort({ createdAt: -1 });

    const sanitized = transactions.map(t => {
      const obj = t.toObject();
      if (obj.status !== 'active' && obj.status !== 'completed') {
        if (obj.seller) {
          delete obj.seller.email;
          delete obj.seller.phone;
        }
      }
      return obj;
    });

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Create a transaction (Lend It — buy or borrow)
 * @route   POST /api/transactions
 * @access  Private
 */
const createTransaction = async (req, res) => {
  const { itemId, type, price, startDate, endDate, paymentMode } = req.body;
  try {
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    // For rent items, check date conflicts with existing transactions
    if (type === 'borrowed' && startDate && endDate) {
      const conflict = await Transaction.findOne({
        item: itemId,
        type: 'borrowed',
        status: { $in: ['pending', 'active'] },
        $or: [
          { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } },
        ],
      });
      if (conflict) {
        return res.status(409).json({ message: 'Selected dates are already booked. Please choose different dates.' });
      }
    }

    const transaction = await Transaction.create({
      item:        itemId,
      buyer:       req.user._id,
      seller:      item.owner,
      type,
      price,
      startDate:   startDate ? new Date(startDate) : undefined,
      endDate:     endDate   ? new Date(endDate)   : undefined,
      returnDate:  endDate   ? new Date(endDate)   : undefined,
      paymentMode: paymentMode || 'cod',
      status:      'pending',
    });

    // For 'bought' (sale) items:
    // If it is only for sale, mark unavailable immediately.
    // If it is both sale and rent, keep it available until approved/confirmed!
    if (type === 'bought' && item.status === 'sale') {
      item.isAvailable = false;
      await item.save();
    }

    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/**
 * @desc    Get booked date ranges for a specific item (for calendar blocking)
 * @route   GET /api/transactions/booked-dates/:itemId
 * @access  Public
 */
const getBookedDates = async (req, res) => {
  try {
    const bookings = await Transaction.find({
      item:   req.params.itemId,
      type:   'borrowed',
      status: { $in: ['pending', 'active'] },
      startDate: { $ne: null },
      endDate:   { $ne: null },
    }).select('startDate endDate -_id');

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get current user's incoming booking/purchase requests (asks)
 * @route   GET /api/transactions/asks
 * @access  Private
 */
const getAsks = async (req, res) => {
  try {
    const transactions = await Transaction.find({ seller: req.user._id })
      .populate('item', 'title description imageUrl images category price salePrice rentPrice status')
      .populate('buyer', 'name email phone department university avatar')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Approve a pending transaction request
 * @route   PUT /api/transactions/:id/approve
 * @access  Private
 */
const approveTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction request not found' });

    // Verify req.user is the seller
    if (transaction.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to approve this transaction' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: `Transaction cannot be approved because it is already ${transaction.status}` });
    }

    // Update status to 'active'
    transaction.status = 'active';
    await transaction.save();

    // If it's a purchase (bought) transaction, make the item unavailable now!
    if (transaction.type === 'bought') {
      const item = await Item.findById(transaction.item);
      if (item) {
        item.isAvailable = false;
        await item.save();
      }
    }

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Reject / Cancel a pending transaction request (Don't want to sell)
 * @route   PUT /api/transactions/:id/reject
 * @access  Private
 */
const rejectTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction request not found' });

    // Verify req.user is the seller
    if (transaction.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to reject this transaction' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: `Transaction cannot be rejected because it is already ${transaction.status}` });
    }

    transaction.status = 'rejected';
    await transaction.save();

    // If it was a 'sale' only item and marked unavailable, make it available again!
    if (transaction.type === 'bought') {
      const item = await Item.findById(transaction.item);
      if (item && item.status === 'sale') {
        item.isAvailable = true;
        await item.save();
      }
    }

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get spend & earnings summary for the logged-in user
 * @route   GET /api/transactions/summary
 * @access  Private
 */
const getSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    // ── Spending (user is buyer) ───────────────────────────────
    const spendTxns = await Transaction.find({ buyer: userId })
      .populate('item', 'title imageUrl images');

    const totalSpent     = spendTxns.reduce((sum, t) => sum + (t.price || 0), 0);
    const totalBought    = spendTxns.filter(t => t.type === 'bought').reduce((sum, t) => sum + (t.price || 0), 0);
    const totalRented    = spendTxns.filter(t => t.type === 'borrowed').reduce((sum, t) => sum + (t.price || 0), 0);

    // ── Earnings (user is seller) ──────────────────────────────
    const earnTxns = await Transaction.find({ seller: userId })
      .populate('item', 'title imageUrl images');

    const totalEarned    = earnTxns.reduce((sum, t) => sum + (t.price || 0), 0);
    const earnedFromSale = earnTxns.filter(t => t.type === 'bought').reduce((sum, t) => sum + (t.price || 0), 0);
    const earnedFromRent = earnTxns.filter(t => t.type === 'borrowed').reduce((sum, t) => sum + (t.price || 0), 0);

    res.json({
      spend: {
        total:   totalSpent,
        buying:  totalBought,
        renting: totalRented,
        count:   spendTxns.length,
        recent:  spendTxns.slice(0, 5),
      },
      earnings: {
        total:    totalEarned,
        fromSale: earnedFromSale,
        fromRent: earnedFromRent,
        count:    earnTxns.length,
        recent:   earnTxns.slice(0, 5),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Submit a report about a seller
 * @route   POST /api/transactions/report
 * @access  Private
 */
const submitReport = async (req, res) => {
  try {
    const { transactionId, sellerId, itemTitle, reason, details } = req.body;

    if (!sellerId || !reason) {
      return res.status(400).json({ message: 'sellerId and reason are required' });
    }

    const report = await Report.create({
      reporter:     req.user._id,
      reportedUser: sellerId,
      transaction:  transactionId || null,
      itemTitle:    itemTitle || '',
      reason,
      details:      details || '',
    });

    res.status(201).json({ message: 'Report submitted successfully', report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getInventory, createTransaction, getBookedDates, getAsks, approveTransaction, rejectTransaction, getSummary, submitReport };
