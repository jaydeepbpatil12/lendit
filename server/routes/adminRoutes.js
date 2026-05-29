const express = require('express');
const router  = express.Router();

const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getStats,
  getAllItems,
  getAllTransactions,
  getAllUsers,
  blockUser,
  unblockUser,
  getAllReports,
  getReportsForUser,
} = require('../controllers/adminController');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

router.get('/stats',                    getStats);
router.get('/items',                    getAllItems);
router.get('/transactions',             getAllTransactions);
router.get('/users',                    getAllUsers);
router.put('/users/:id/block',          blockUser);
router.put('/users/:id/unblock',        unblockUser);
router.get('/reports',                  getAllReports);
router.get('/reports/user/:userId',     getReportsForUser);

module.exports = router;
