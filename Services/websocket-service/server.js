const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const redisClient = require('../shared/config/redis');
const kafkaClient = require('../shared/config/kafka');

const PORT = process.env.PORT || 3002;

const app = express();
const server = http.createServer(app);

// Socket.IO server with CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Redis clients for pub/sub
let redis;

// Store active connections
const activeConnections = new Map();

// Initialize Redis and Kafka
const initialize = async () => {
  try {
    // Connect to Redis
    redis = redisClient.connect();
    console.log('✅ WebSocket Service - Redis Connected');

    // Initialize Kafka consumer
    const consumer = await kafkaClient.createConsumer(
      'websocket-service-group',
      ['bid-events', 'auction-events', 'notification-events']
    );

    // Handle Kafka messages
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          console.log(`📩 Kafka Event [${topic}]:`, event.type);

          // Publish to Redis for horizontal scaling
          await redis.pubClient.publish('auction-updates', JSON.stringify(event));

          // Also emit directly to connected clients on this instance
          handleEvent(event);
        } catch (error) {
          console.error('Error processing Kafka message:', error);
        }
      },
    });

    // Subscribe to Redis pub/sub for events from other WebSocket instances
    redis.subClient.subscribe('auction-updates', (err, count) => {
      if (err) {
        console.error('Failed to subscribe to Redis channel:', err);
      } else {
        console.log(`✅ Subscribed to ${count} Redis channel(s)`);
      }
    });

    redis.subClient.on('message', (channel, message) => {
      try {
        const event = JSON.parse(message);
        handleEvent(event);
      } catch (error) {
        console.error('Error handling Redis message:', error);
      }
    });

  } catch (error) {
    console.error('Initialization error:', error);
    process.exit(1);
  }
};

// Handle different event types
const handleEvent = (event) => {
  const { type, auctionId } = event;

  switch (type) {
    case 'BID_PLACED':
      // Emit to all clients watching this auction
      io.to(`auction:${auctionId}`).emit('bidPlaced', {
        auctionId,
        bidder: event.bidder,
        amount: event.amount,
        timestamp: event.timestamp,
      });

      // Emit to previous bidder if they got outbid
      if (event.previousBidder) {
        emitToUser(event.previousBidder, 'outbid', {
          auctionId,
          newBidder: event.bidder,
          amount: event.amount,
        });
      }
      break;

    case 'AUCTION_CREATED':
      io.emit('auctionCreated', {
        auction: event.auction,
      });
      break;

    case 'AUCTION_ENDED':
      io.to(`auction:${auctionId}`).emit('auctionEnded', {
        auctionId,
        winner: event.winner,
        finalPrice: event.finalPrice,
      });
      break;

    case 'AUCTION_ENDING_SOON':
      io.to(`auction:${auctionId}`).emit('auctionEndingSoon', {
        auctionId,
        timeRemaining: event.timeRemaining,
      });
      break;

    case 'AUCTION_CANCELLED':
      io.to(`auction:${auctionId}`).emit('auctionCancelled', {
        auctionId,
      });
      break;

    default:
      console.log('Unknown event type:', type);
  }
};

// Emit event to specific user
const emitToUser = (userId, event, data) => {
  const userSockets = activeConnections.get(userId.toString());
  if (userSockets) {
    userSockets.forEach((socketId) => {
      io.to(socketId).emit(event, data);
    });
  }
};

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`🟢 Client connected: ${socket.id}`);

  // Handle user authentication
  socket.on('authenticate', (userId) => {
    socket.userId = userId;

    // Track user's socket connections
    if (!activeConnections.has(userId)) {
      activeConnections.set(userId, new Set());
    }
    activeConnections.get(userId).add(socket.id);

    console.log(`✅ User ${userId} authenticated on socket ${socket.id}`);
  });

  // Join auction room
  socket.on('joinAuction', (auctionId) => {
    socket.join(`auction:${auctionId}`);
    console.log(`Socket ${socket.id} joined auction:${auctionId}`);

    socket.emit('joinedAuction', { auctionId });
  });

  // Leave auction room
  socket.on('leaveAuction', (auctionId) => {
    socket.leave(`auction:${auctionId}`);
    console.log(`Socket ${socket.id} left auction:${auctionId}`);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`🔴 Client disconnected: ${socket.id}`);

    // Remove from active connections
    if (socket.userId) {
      const userSockets = activeConnections.get(socket.userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          activeConnections.delete(socket.userId);
        }
      }
    }
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'websocket-service',
    connections: io.engine.clientsCount,
  });
});

// Get connection stats
app.get('/stats', (req, res) => {
  res.json({
    totalConnections: io.engine.clientsCount,
    uniqueUsers: activeConnections.size,
    rooms: Array.from(io.sockets.adapter.rooms.keys()),
  });
});

// Start server
const startServer = async () => {
  await initialize();

  server.listen(PORT, () => {
    console.log(`🚀 WebSocket Service running on port ${PORT}`);
  });
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');

  io.close(() => {
    console.log('WebSocket connections closed');
  });

  await redisClient.disconnect();
  await kafkaClient.disconnect();

  process.exit(0);
});

startServer();

module.exports = { app, io };
