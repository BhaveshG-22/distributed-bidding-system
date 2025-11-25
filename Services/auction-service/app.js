const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('../shared/config/database');
const kafkaClient = require('../shared/config/kafka');
const errorHandler = require('../shared/middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const auctionRoutes = require('./routes/auctions');
const bidRoutes = require('./routes/bids');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'auction-service' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/auctions', auctionRoutes);
app.use('/api/bids', bidRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

// Initialize connections and start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Initialize Kafka
    kafkaClient.initialize();
    await kafkaClient.createProducer();

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Auction Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await kafkaClient.disconnect();
  process.exit(0);
});

startServer();

module.exports = app;
