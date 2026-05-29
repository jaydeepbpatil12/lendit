const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['bought', 'borrowed'],
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    // For rent/borrow transactions
    startDate: { type: Date, default: null },
    endDate:   { type: Date, default: null },

    // Legacy single return date kept for backward compat
    returnDate: { type: Date },

    paymentMode: {
      type: String,
      enum: ['cod', 'upi'],
      default: 'cod',
    },

    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'returned', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
