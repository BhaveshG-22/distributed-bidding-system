const express = require('express');
const connectDB = require('../shared/config/database');
const redisClient = require('../shared/config/redis');
const kafkaClient = require('../shared/config/kafka');
const LeaderElection = require('./services/leaderElection');
const AuctionScheduler = require('./services/auctionScheduler');

const app = express();
const PORT = process.env.PORT || 3004;

let leaderElection;
let auctionScheduler;

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'scheduler-service',
    isLeader: leaderElection ? leaderElection.getIsLeader() : false,
    nodeId: leaderElection ? leaderElection.getNodeId() : 'unknown',
  });
});

// Get scheduler status
app.get('/status', (req, res) => {
  res.json({
    nodeId: leaderElection.getNodeId(),
    isLeader: leaderElection.getIsLeader(),
    uptime: process.uptime(),
  });
});

// Start service
const startService = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Connect to Redis
    const redis = redisClient.connect();

    // Initialize Kafka
    kafkaClient.initialize();
    await kafkaClient.createProducer();

    // Start leader election
    leaderElection = new LeaderElection(redis.client);
    await leaderElection.start();

    // Start auction scheduler
    auctionScheduler = new AuctionScheduler(leaderElection);
    auctionScheduler.start();

    // Start HTTP server
    app.listen(PORT, () => {
      console.log(`🚀 Scheduler Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start scheduler service:', error);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');

  if (auctionScheduler) {
    auctionScheduler.stop();
  }

  if (leaderElection) {
    await leaderElection.stop();
  }

  await redisClient.disconnect();
  await kafkaClient.disconnect();

  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startService();

module.exports = app;
