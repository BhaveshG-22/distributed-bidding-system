# Setup Guide

This guide will walk you through setting up the Distributed Auction System on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Docker** (v20.10+) and **Docker Compose** (v2.0+)
- **Node.js** (v16+) and **npm** (for local development)
- **Git**

## Quick Start with Docker (Recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/BhaveshG-22/distributed-bidding-system.git
cd distributed-bidding-system
```

### 2. Create Environment File

```bash
cp .env.example .env
```

Edit `.env` and update the values (especially `JWT_SECRET` and email settings):

```bash
# Important: Change these values!
JWT_SECRET=your-super-secret-jwt-key-change-in-production
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
```

### 3. Start All Services

```bash
docker-compose up --build
```

This will start:
- MongoDB (port 27017)
- Redis (port 6379)
- Kafka + Zookeeper (port 9092)
- Auction Service (port 3001)
- WebSocket Service (port 3002)
- Notification Service (port 3003)
- Scheduler Service (port 3004)
- Frontend (port 3000)

### 4. Initialize MongoDB Replica Set

In a new terminal, run:

```bash
docker exec -it mongo mongosh
```

Then execute:

```javascript
rs.initiate({
  _id: "rs0",
  members: [{ _id: 0, host: "mongo:27017" }]
})
```

Type `exit` to leave the MongoDB shell.

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001/api
- **WebSocket**: http://localhost:3002

## Manual Setup (Without Docker)

### 1. Install Dependencies

Install MongoDB, Redis, and Kafka on your system:

- **MongoDB**: https://www.mongodb.com/try/download/community
- **Redis**: https://redis.io/download
- **Kafka**: https://kafka.apache.org/quickstart

### 2. Start Infrastructure

```bash
# Terminal 1: Start MongoDB as replica set
mongod --replSet rs0

# Terminal 2: Start Redis
redis-server

# Terminal 3: Start Zookeeper
bin/zookeeper-server-start.sh config/zookeeper.properties

# Terminal 4: Start Kafka
bin/kafka-server-start.sh config/server.properties
```

### 3. Initialize MongoDB Replica Set

```bash
mongosh
> rs.initiate()
```

### 4. Install Service Dependencies

```bash
# Auction Service
cd Services/auction-service
npm install

# WebSocket Service
cd ../websocket-service
npm install

# Notification Service
cd ../notification-service
npm install

# Scheduler Service
cd ../scheduler-service
npm install

# Frontend
cd ../../client
npm install
```

### 5. Configure Environment Variables

Create `.env` files in each service directory with appropriate values:

```bash
# Example for auction-service/.env
PORT=3001
MONGODB_URI=mongodb://admin:admin123@localhost:27017/auction-db?authSource=admin
REDIS_HOST=localhost
REDIS_PORT=6379
KAFKA_BROKERS=localhost:9092
JWT_SECRET=your-secret-key
```

### 6. Start Services

```bash
# Terminal 1: Auction Service
cd Services/auction-service
npm run dev

# Terminal 2: WebSocket Service
cd Services/websocket-service
npm run dev

# Terminal 3: Notification Service
cd Services/notification-service
npm run dev

# Terminal 4: Scheduler Service
cd Services/scheduler-service
npm run dev

# Terminal 5: Frontend
cd client
npm run dev
```

## Email Configuration

To enable email notifications:

1. **Gmail Users**:
   - Enable 2FA on your Google account
   - Generate an App Password: https://myaccount.google.com/apppasswords
   - Use the app password in `EMAIL_PASSWORD`

2. **Other Providers**: Update `EMAIL_HOST` and `EMAIL_PORT` in `.env`

## Verification

### Check Service Health

```bash
# Auction Service
curl http://localhost:3001/health

# WebSocket Service
curl http://localhost:3002/health

# Notification Service
curl http://localhost:3003/health

# Scheduler Service
curl http://localhost:3004/health
```

### View Logs

```bash
# Docker
docker-compose logs -f [service-name]

# Examples
docker-compose logs -f auction-service
docker-compose logs -f websocket-service
```

### Check Scheduler Leader Election

```bash
curl http://localhost:3004/status
```

Should return:
```json
{
  "nodeId": "scheduler-1234-...",
  "isLeader": true,
  "uptime": 123.45
}
```

## Testing the System

### 1. Create a User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the returned `token` for authenticated requests.

### 3. Create an Auction

```bash
curl -X POST http://localhost:3001/api/auctions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Test Auction",
    "description": "A test auction",
    "category": "Electronics",
    "startingPrice": 100,
    "bidIncrement": 10,
    "startTime": "2025-11-25T00:00:00Z",
    "endTime": "2025-11-30T00:00:00Z"
  }'
```

### 4. Place a Bid

```bash
curl -X POST http://localhost:3001/api/bids/auction/AUCTION_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "amount": 110
  }'
```

## Troubleshooting

### MongoDB Connection Issues

```bash
# Check if MongoDB is running
docker ps | grep mongo

# View MongoDB logs
docker logs mongo

# Restart MongoDB
docker-compose restart mongo
```

### Kafka Connection Issues

```bash
# Check Kafka logs
docker logs kafka

# Verify Kafka topics
docker exec -it kafka kafka-topics.sh --list --bootstrap-server localhost:9092
```

### Service Not Starting

```bash
# Check logs
docker-compose logs [service-name]

# Rebuild service
docker-compose up --build [service-name]

# Remove all containers and restart
docker-compose down
docker-compose up --build
```

### Port Already in Use

```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 PID
```

## Stopping the System

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clears all data)
docker-compose down -v
```

## Production Deployment

For production deployment:

1. Change `JWT_SECRET` to a strong, random value
2. Use proper email credentials
3. Set `NODE_ENV=production`
4. Configure MongoDB Atlas or managed MongoDB
5. Use Redis Cloud or managed Redis
6. Consider using managed Kafka (Confluent Cloud, AWS MSK)
7. Set up SSL/TLS certificates
8. Implement rate limiting
9. Configure monitoring and logging

## Next Steps

- Read the [API Documentation](./API.md)
- Review the [Architecture Documentation](../README.md#architecture)
- Test the system with the frontend at http://localhost:3000
