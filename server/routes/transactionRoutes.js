const express = require('express');
const router = express.Router();
const {
  getInventory,
  createTransaction,
  getBookedDates,
  getAsks,
  approveTransaction,
  rejectTransaction,
  getSummary,
  submitReport,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');

router.get('/inventory', protect, getInventory);
router.get('/asks', protect, getAsks);
router.get('/summary', protect, getSummary);
router.post('/', protect, createTransaction);
router.put('/:id/approve', protect, approveTransaction);
router.put('/:id/reject', protect, rejectTransaction);

// Submit a report about a seller (buyer only)
router.post('/report', protect, submitReport);

// Public — used by calendar to show unavailable dates
router.get('/booked-dates/:itemId', getBookedDates);

module.exports = router;
