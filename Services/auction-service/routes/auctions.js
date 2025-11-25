const express = require('express');
const router = express.Router();
const auctionController = require('../controllers/auctionController');
const { authMiddleware } = require('../../shared/middleware/auth');

// Public routes
router.get('/', auctionController.getAuctions);
router.get('/:id', auctionController.getAuctionById);

// Protected routes
router.post('/', authMiddleware, auctionController.createAuction);
router.put('/:id', authMiddleware, auctionController.updateAuction);
router.delete('/:id', authMiddleware, auctionController.cancelAuction);
router.get('/user/my-auctions', authMiddleware, auctionController.getUserAuctions);
router.post('/:id/watch', authMiddleware, auctionController.toggleWatchlist);

module.exports = router;
