const express = require('express');
const cors = require('cors');
const connectDB = require('../shared/config/database');
const kafkaClient = require('../shared/config/kafka');
const emailService = require('./services/emailService');
const notificationService = require('./services/notificationService');
const User = require('../shared/models/User');
const Auction = require('../shared/models/Auction');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'notification-service' });
});

const PORT = process.env.PORT || 3003;

// Process different event types
const processEvent = async (event) => {
  try {
    const { type, auctionId, bidder, amount, previousBidder, winner } = event;

    switch (type) {
      case 'BID_PLACED':
        // Get auction and notify watchers
        const auction = await Auction.findById(auctionId).populate('watchers seller');

        if (auction) {
          // Notify watchers (excluding the bidder)
          for (const watcher of auction.watchers) {
            if (watcher._id.toString() !== bidder.toString()) {
              await notificationService.createBidNotification(watcher._id, auction, {
                _id: event.bidId,
                amount,
              });

              // Send email notification
              try {
                await emailService.sendBidNotification(watcher, auction, { amount });
              } catch (error) {
                console.error('Failed to send email:', error);
              }
            }
          }

          // Notify seller
          if (auction.seller._id.toString() !== bidder.toString()) {
            await notificationService.createBidNotification(auction.seller._id, auction, {
              _id: event.bidId,
              amount,
            });
          }

          // Notify previous bidder they were outbid
          if (previousBidder && previousBidder.toString() !== bidder.toString()) {
            const prevBidderUser = await User.findById(previousBidder);
            await notificationService.createOutbidNotification(
              previousBidder,
              auction,
              { amount }
            );

            try {
              await emailService.sendOutbidNotification(prevBidderUser, auction, {
                amount,
              });
            } catch (error) {
              console.error('Failed to send outbid email:', error);
            }
          }
        }
        break;

      case 'AUCTION_ENDED':
        const endedAuction = await Auction.findById(auctionId).populate('winner seller');

        if (endedAuction && endedAuction.winner) {
          // Notify winner
          const winnerUser = await User.findById(endedAuction.winner);
          await notificationService.createAuctionWonNotification(
            endedAuction.winner._id,
            endedAuction
          );

          try {
            await emailService.sendAuctionWonNotification(winnerUser, endedAuction);
          } catch (error) {
            console.error('Failed to send winner email:', error);
          }

          // Notify seller
          await notificationService.createNotification(
            endedAuction.seller._id,
            'auction_ended',
            'Auction Ended',
            `Your auction "${endedAuction.title}" has ended. Winner: ${winnerUser.username}`,
            {
              auction: endedAuction._id,
              winner: endedAuction.winner._id,
              finalPrice: endedAuction.currentPrice,
            }
          );
        }
        break;

      case 'AUCTION_ENDING_SOON':
        const soonAuction = await Auction.findById(auctionId).populate('watchers currentBidder');

        if (soonAuction) {
          const timeRemaining = event.timeRemaining || '15 minutes';

          // Notify current bidder
          if (soonAuction.currentBidder) {
            const currentBidderUser = await User.findById(soonAuction.currentBidder);
            await notificationService.createAuctionEndingSoonNotification(
              soonAuction.currentBidder._id,
              soonAuction,
              timeRemaining
            );

            try {
              await emailService.sendAuctionEndingSoonNotification(
                currentBidderUser,
                soonAuction,
                timeRemaining
              );
            } catch (error) {
              console.error('Failed to send ending soon email:', error);
            }
          }

          // Notify watchers
          for (const watcher of soonAuction.watchers) {
            if (
              !soonAuction.currentBidder ||
              watcher._id.toString() !== soonAuction.currentBidder._id.toString()
            ) {
              await notificationService.createAuctionEndingSoonNotification(
                watcher._id,
                soonAuction,
                timeRemaining
              );
            }
          }
        }
        break;

      default:
        console.log('Unknown event type:', type);
    }
  } catch (error) {
    console.error('Error processing event:', error);
  }
};

// Start service
const startService = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Initialize Kafka consumer
    const consumer = await kafkaClient.createConsumer('notification-service-group', [
      'bid-events',
      'auction-events',
      'notification-events',
    ]);

    // Process messages
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          console.log(`📩 Received event [${topic}]:`, event.type);

          await processEvent(event);
        } catch (error) {
          console.error('Error processing message:', error);
        }
      },
    });

    // Start HTTP server
    app.listen(PORT, () => {
      console.log(`🚀 Notification Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start notification service:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await kafkaClient.disconnect();
  process.exit(0);
});

startService();

module.exports = app;
