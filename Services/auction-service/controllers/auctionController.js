const Auction = require('../../shared/models/Auction');
const Bid = require('../../shared/models/Bid');
const kafkaClient = require('../../shared/config/kafka');

// Create new auction
exports.createAuction = async (req, res, next) => {
  try {
    const {
      title,
      description,
      images,
      category,
      startingPrice,
      reservePrice,
      bidIncrement,
      startTime,
      endTime,
    } = req.body;

    const auction = await Auction.create({
      title,
      description,
      images,
      category,
      startingPrice,
      currentPrice: startingPrice,
      reservePrice,
      bidIncrement,
      startTime,
      endTime,
      seller: req.userId,
      status: 'active',
    });

    // Publish auction created event
    await kafkaClient.sendMessage('auction-events', {
      value: {
        type: 'AUCTION_CREATED',
        auctionId: auction._id,
        auction: auction.toObject(),
        timestamp: new Date(),
      },
    });

    res.status(201).json({
      message: 'Auction created successfully',
      auction,
    });
  } catch (error) {
    next(error);
  }
};

// Get all auctions with filters
exports.getAuctions = async (req, res, next) => {
  try {
    const {
      status = 'active',
      category,
      search,
      page = 1,
      limit = 20,
      sortBy = 'endTime',
      order = 'asc',
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'desc' ? -1 : 1;

    const auctions = await Auction.find(query)
      .populate('seller', 'username email')
      .populate('currentBidder', 'username')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Auction.countDocuments(query);

    res.json({
      auctions,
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

// Get single auction by ID
exports.getAuctionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const auction = await Auction.findById(id)
      .populate('seller', 'username email firstName lastName')
      .populate('currentBidder', 'username');

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Get recent bids
    const recentBids = await Bid.find({ auction: id })
      .populate('bidder', 'username')
      .sort({ timestamp: -1 })
      .limit(10);

    res.json({
      auction,
      recentBids,
    });
  } catch (error) {
    next(error);
  }
};

// Update auction (only by seller before auction starts or if no bids)
exports.updateAuction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const auction = await Auction.findById(id);

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Check if user is the seller
    if (auction.seller.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this auction' });
    }

    // Check if auction has bids
    if (auction.totalBids > 0) {
      return res.status(400).json({
        error: 'Cannot update auction with existing bids',
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'title',
      'description',
      'images',
      'reservePrice',
      'bidIncrement',
      'endTime',
    ];

    allowedUpdates.forEach((field) => {
      if (updates[field] !== undefined) {
        auction[field] = updates[field];
      }
    });

    await auction.save();

    res.json({
      message: 'Auction updated successfully',
      auction,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel auction
exports.cancelAuction = async (req, res, next) => {
  try {
    const { id } = req.params;

    const auction = await Auction.findById(id);

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Check if user is the seller
    if (auction.seller.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to cancel this auction' });
    }

    if (auction.status === 'ended') {
      return res.status(400).json({ error: 'Cannot cancel ended auction' });
    }

    auction.status = 'cancelled';
    await auction.save();

    // Publish event
    await kafkaClient.sendMessage('auction-events', {
      value: {
        type: 'AUCTION_CANCELLED',
        auctionId: auction._id,
        timestamp: new Date(),
      },
    });

    res.json({
      message: 'Auction cancelled successfully',
      auction,
    });
  } catch (error) {
    next(error);
  }
};

// Get user's auctions (as seller)
exports.getUserAuctions = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { seller: req.userId };

    if (status) query.status = status;

    const auctions = await Auction.find(query)
      .sort({ createdAt: -1 })
      .populate('currentBidder', 'username');

    res.json({ auctions });
  } catch (error) {
    next(error);
  }
};

// Add/Remove auction from watchlist
exports.toggleWatchlist = async (req, res, next) => {
  try {
    const { id } = req.params;

    const auction = await Auction.findById(id);

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    const isWatching = auction.watchers.includes(req.userId);

    if (isWatching) {
      auction.watchers = auction.watchers.filter(
        (watcher) => watcher.toString() !== req.userId
      );
    } else {
      auction.watchers.push(req.userId);
    }

    await auction.save();

    res.json({
      message: isWatching ? 'Removed from watchlist' : 'Added to watchlist',
      isWatching: !isWatching,
    });
  } catch (error) {
    next(error);
  }
};
