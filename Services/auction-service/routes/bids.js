const express = require('express');
const router = express.Router();
const bidController = require('../controllers/bidController');
const { authMiddleware } = require('../../shared/middleware/auth');

// All bid routes require authentication
router.post('/auction/:auctionId', authMiddleware, bidController.placeBid);
router.get('/auction/:auctionId', bidController.getAuctionBids);
router.get('/user/my-bids', authMiddleware, bidController.getUserBids);
router.get('/user/active-bids', authMiddleware, bidController.getUserActiveBids);

module.exports = router;
