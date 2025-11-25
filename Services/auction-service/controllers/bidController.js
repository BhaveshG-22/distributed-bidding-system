const Auction = require('../../shared/models/Auction');
const Bid = require('../../shared/models/Bid');
const User = require('../../shared/models/User');
const kafkaClient = require('../../shared/config/kafka');
const mongoose = require('mongoose');

// Place a bid
exports.placeBid = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { auctionId } = req.params;
    const { amount } = req.body;
    const bidderId = req.userId;

    // Find auction with session for transaction
    const auction = await Auction.findById(auctionId).session(session);

    if (!auction) {
      await session.abortTransaction();
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Validate auction status
    if (!auction.isActive()) {
      await session.abortTransaction();
      return res.status(400).json({ error: 'Auction is not active' });
    }

    // Check if user is the seller
    if (auction.seller.toString() === bidderId) {
      await session.abortTransaction();
      return res.status(400).json({ error: 'Seller cannot bid on their own auction' });
    }

    // Validate bid amount
    const minimumBid = auction.currentPrice + auction.bidIncrement;
    if (amount < minimumBid) {
      await session.abortTransaction();
      return res.status(400).json({
        error: `Bid must be at least ${minimumBid}`,
        minimumBid,
      });
    }

    // Check user balance
    const user = await User.findById(bidderId).session(session);
    if (user.balance < amount) {
      await session.abortTransaction();
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Create bid
    const bid = await Bid.create(
      [
        {
          auction: auctionId,
          bidder: bidderId,
          amount,
          bidNumber: auction.totalBids + 1,
          status: 'accepted',
        },
      ],
      { session }
    );

    // Update previous highest bidder status
    if (auction.currentBidder) {
      await Bid.updateMany(
        {
          auction: auctionId,
          bidder: auction.currentBidder,
          status: 'accepted',
        },
        { status: 'outbid' },
        { session }
      );
    }

    // Update auction
    const previousBidder = auction.currentBidder;
    auction.currentPrice = amount;
    auction.currentBidder = bidderId;
    auction.totalBids += 1;
    auction.version += 1;

    await auction.save({ session });

    await session.commitTransaction();

    // Publish bid event to Kafka
    await kafkaClient.sendMessage('bid-events', {
      value: {
        type: 'BID_PLACED',
        auctionId: auction._id,
        bidId: bid[0]._id,
        bidder: bidderId,
        amount,
        previousBidder,
        timestamp: new Date(),
      },
    });

    // Populate bid for response
    const populatedBid = await Bid.findById(bid[0]._id).populate(
      'bidder',
      'username'
    );

    res.status(201).json({
      message: 'Bid placed successfully',
      bid: populatedBid,
      auction: {
        currentPrice: auction.currentPrice,
        totalBids: auction.totalBids,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// Get bids for an auction
exports.getAuctionBids = async (req, res, next) => {
  try {
    const { auctionId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bids = await Bid.find({ auction: auctionId })
      .populate('bidder', 'username')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Bid.countDocuments({ auction: auctionId });

    res.json({
      bids,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get user's bids
exports.getUserBids = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { bidder: req.userId };

    if (status) query.status = status;

    const bids = await Bid.find(query)
      .populate('auction', 'title currentPrice status endTime')
      .sort({ timestamp: -1 })
      .limit(50);

    res.json({ bids });
  } catch (error) {
    next(error);
  }
};

// Get user's active bids (where they are current high bidder)
exports.getUserActiveBids = async (req, res, next) => {
  try {
    const auctions = await Auction.find({
      currentBidder: req.userId,
      status: 'active',
    })
      .populate('seller', 'username')
      .sort({ endTime: 1 });

    res.json({ auctions });
  } catch (error) {
    next(error);
  }
};
