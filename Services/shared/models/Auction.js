const mongoose = require('mongoose');

const auctionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Auction title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    images: [
      {
        type: String,
      },
    ],
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Electronics', 'Fashion', 'Home', 'Sports', 'Art', 'Collectibles', 'Other'],
    },
    startingPrice: {
      type: Number,
      required: [true, 'Starting price is required'],
      min: [0, 'Starting price must be positive'],
    },
    currentPrice: {
      type: Number,
      required: true,
      min: [0, 'Current price must be positive'],
    },
    reservePrice: {
      type: Number,
      default: null,
      min: [0, 'Reserve price must be positive'],
    },
    bidIncrement: {
      type: Number,
      default: 10,
      min: [1, 'Bid increment must be at least 1'],
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    currentBidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'ended', 'cancelled'],
      default: 'draft',
    },
    startTime: {
      type: Date,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
    },
    totalBids: {
      type: Number,
      default: 0,
    },
    watchers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reserveMet: {
      type: Boolean,
      default: false,
    },
    // For optimistic locking
    version: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
auctionSchema.index({ status: 1, endTime: 1 });
auctionSchema.index({ seller: 1 });
auctionSchema.index({ category: 1, status: 1 });
auctionSchema.index({ endTime: 1 });

// Virtual for time remaining
auctionSchema.virtual('timeRemaining').get(function () {
  if (this.status !== 'active') return 0;
  const now = new Date();
  const remaining = this.endTime - now;
  return Math.max(0, remaining);
});

// Method to check if auction is active
auctionSchema.methods.isActive = function () {
  const now = new Date();
  return (
    this.status === 'active' &&
    now >= this.startTime &&
    now <= this.endTime
  );
};

// Pre-save hook to validate dates
auctionSchema.pre('save', function (next) {
  if (this.startTime >= this.endTime) {
    return next(new Error('End time must be after start time'));
  }

  if (this.reservePrice && this.reservePrice < this.startingPrice) {
    return next(new Error('Reserve price must be greater than or equal to starting price'));
  }

  // Check if reserve price is met
  if (this.reservePrice && this.currentPrice >= this.reservePrice) {
    this.reserveMet = true;
  }

  next();
});

module.exports = mongoose.model('Auction', auctionSchema);
