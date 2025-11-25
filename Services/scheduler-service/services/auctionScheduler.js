const Auction = require('../../shared/models/Auction');
const kafkaClient = require('../../shared/config/kafka');

class AuctionScheduler {
  constructor(leaderElection) {
    this.leaderElection = leaderElection;
    this.checkInterval = null;
    this.checkFrequency = 30000; // Check every 30 seconds
    this.endingSoonThreshold = 15 * 60 * 1000; // 15 minutes
  }

  start() {
    console.log('📅 Auction Scheduler started');

    // Run immediately
    this.checkAuctions();

    // Then run periodically
    this.checkInterval = setInterval(() => {
      this.checkAuctions();
    }, this.checkFrequency);
  }

  async checkAuctions() {
    // Only leader should process auctions
    if (!this.leaderElection.getIsLeader()) {
      return;
    }

    console.log('🔍 Checking auctions...');

    try {
      await this.checkExpiredAuctions();
      await this.checkEndingSoonAuctions();
      await this.activatePendingAuctions();
    } catch (error) {
      console.error('Error checking auctions:', error);
    }
  }

  async checkExpiredAuctions() {
    try {
      const now = new Date();

      // Find active auctions that have ended
      const expiredAuctions = await Auction.find({
        status: 'active',
        endTime: { $lte: now },
      }).populate('currentBidder seller');

      console.log(`Found ${expiredAuctions.length} expired auctions`);

      for (const auction of expiredAuctions) {
        await this.closeAuction(auction);
      }
    } catch (error) {
      console.error('Error checking expired auctions:', error);
    }
  }

  async closeAuction(auction) {
    try {
      console.log(`🔒 Closing auction: ${auction._id} - "${auction.title}"`);

      // Determine winner
      const hasWinner = auction.currentBidder && auction.totalBids > 0;
      const reserveMet = !auction.reservePrice || auction.currentPrice >= auction.reservePrice;

      auction.status = 'ended';

      if (hasWinner && reserveMet) {
        auction.winner = auction.currentBidder;
      } else {
        auction.winner = null;
      }

      await auction.save();

      // Publish auction ended event
      await kafkaClient.sendMessage('auction-events', {
        value: {
          type: 'AUCTION_ENDED',
          auctionId: auction._id,
          winner: auction.winner,
          finalPrice: auction.currentPrice,
          reserveMet,
          timestamp: new Date(),
        },
      });

      console.log(`✅ Auction ${auction._id} closed. Winner: ${auction.winner || 'None'}`);
    } catch (error) {
      console.error(`Error closing auction ${auction._id}:`, error);
    }
  }

  async checkEndingSoonAuctions() {
    try {
      const now = new Date();
      const threshold = new Date(now.getTime() + this.endingSoonThreshold);

      // Find auctions ending in the next 15 minutes
      const endingSoonAuctions = await Auction.find({
        status: 'active',
        endTime: { $gt: now, $lte: threshold },
      });

      for (const auction of endingSoonAuctions) {
        // Check if we already sent a notification (using metadata or separate collection)
        // For simplicity, we'll send the event and let the notification service dedupe
        const timeRemaining = Math.floor((auction.endTime - now) / 1000 / 60);

        if (timeRemaining <= 15 && timeRemaining > 0) {
          await kafkaClient.sendMessage('auction-events', {
            value: {
              type: 'AUCTION_ENDING_SOON',
              auctionId: auction._id,
              timeRemaining: `${timeRemaining} minutes`,
              timestamp: new Date(),
            },
          });

          console.log(
            `⏰ Auction ${auction._id} ending in ${timeRemaining} minutes`
          );
        }
      }
    } catch (error) {
      console.error('Error checking ending soon auctions:', error);
    }
  }

  async activatePendingAuctions() {
    try {
      const now = new Date();

      // Find draft auctions that should start
      const pendingAuctions = await Auction.find({
        status: 'draft',
        startTime: { $lte: now },
      });

      console.log(`Found ${pendingAuctions.length} auctions to activate`);

      for (const auction of pendingAuctions) {
        auction.status = 'active';
        await auction.save();

        // Publish auction started event
        await kafkaClient.sendMessage('auction-events', {
          value: {
            type: 'AUCTION_STARTED',
            auctionId: auction._id,
            auction: auction.toObject(),
            timestamp: new Date(),
          },
        });

        console.log(`🚀 Auction ${auction._id} activated`);
      }
    } catch (error) {
      console.error('Error activating pending auctions:', error);
    }
  }

  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    console.log('🛑 Auction Scheduler stopped');
  }
}

module.exports = AuctionScheduler;
