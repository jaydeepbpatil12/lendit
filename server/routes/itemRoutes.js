const express = require('express');
const router = express.Router();
const {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getMyListings,
  getStats,
} = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');

// @route  GET  /api/items          — Public listing with optional ?status & ?search
// @route  POST /api/items          — Create a new listing (Private)
router.route('/').get(getItems).post(protect, createItem);

// @route  GET /api/items/stats     — Platform-wide stats (Public)
router.get('/stats', getStats);

// @route  GET /api/items/my-listings — Get current user's listings (Private)
router.get('/my-listings', protect, getMyListings);

// @route  GET    /api/items/:id    — Get single item (Public)
// @route  PUT    /api/items/:id    — Update item (Private / owner)
// @route  DELETE /api/items/:id    — Delete item (Private / owner)
router.route('/:id').get(getItemById).put(protect, updateItem).delete(protect, deleteItem);

module.exports = router;
