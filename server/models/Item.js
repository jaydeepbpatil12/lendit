const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Item description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    // Separate pricing for sale and rent (in ₹)
    salePrice: {
      type: Number,
      min: [0, 'Sale price cannot be negative'],
      default: null,
    },
    rentPrice: {
      type: Number,
      min: [0, 'Rent price cannot be negative'],
      default: null,
    },

    // Legacy single price field kept for backward compatibility
    price: {
      type: Number,
      default: 0,
    },

    // Product photos stored as base64 data URIs or external URLs (2–4 required)
    // Validation (min 2, max 4) is enforced in the controller, not here,
    // so that existing items with 0 images don't break on load/update.
    images: {
      type: [String],
      default: [],
    },

    // Legacy single imageUrl kept for backward compatibility
    imageUrl: { type: String, default: '' },

    category: {
      type: String,
      enum: ['Books', 'Electronics', 'Clothing', 'Furniture', 'Sports', 'Other'],
      default: 'Other',
    },

    // 'both' means the item is listed for both sale AND rent
    status: {
      type: String,
      enum: ['sale', 'rent', 'both'],
      required: [true, 'Status (sale, rent, or both) is required'],
    },

    isAvailable: { type: Boolean, default: true },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

itemSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Item', itemSchema);
