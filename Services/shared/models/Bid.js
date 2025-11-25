const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: true,
      index: true,
    },
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Bid amount is required'],
      min: [0, 'Bid amount must be positive'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'outbid'],
      default: 'accepted',
    },
    isAutoBid: {
      type: Boolean,
      default: false,
    },
    // For tracking the bid sequence
    bidNumber: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
bidSchema.index({ auction: 1, timestamp: -1 });
bidSchema.index({ bidder: 1, timestamp: -1 });
bidSchema.index({ auction: 1, bidNumber: 1 }, { unique: true });

// Virtual to check if this was the winning bid
bidSchema.virtual('isWinningBid').get(function () {
  // This would need to be populated by checking against the auction's final state
  return this.status === 'accepted';
});

module.exports = mongoose.model('Bid', bidSchema);
