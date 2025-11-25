# Real-Time Distributed Auction System

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![MongoDB](https://img.shields.io/badge/MongoDB-Replica%20Set-green)

A scalable, event-driven distributed auction platform built with the MERN stack, enabling real-time bidding with fault tolerance, concurrency control, and automated auction management.

## 📋 Table of Contents

- [Overview](#overview)
- [Team Information](#team-information)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [System Requirements](#system-requirements)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Deployment](#deployment)
- [Milestones](#milestones)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The Real-Time Distributed Auction System is a MERN-based platform designed to demonstrate core distributed systems concepts including:

- **Scalability**: Horizontal scaling of microservices
- **Fault Tolerance**: Queue-based communication ensures no data loss
- **Concurrency**: Real-time bid updates via WebSockets
- **Consistency**: Single-writer model prevents duplicate auction winners
- **Coordination**: Leader election for synchronized auction closure

Users can participate in live bidding events with real-time updates, automated notifications, and reliable bid synchronization across distributed nodes.

**Course**: Distributed Systems (COSC 4437)
**Instructor**: Palak Mejpara
**Semester**: Fall 2025
**Group**: Project Group 4

## 👥 Team Information

| Member Name | Student ID | Role | Feature Owned |
|-------------|-----------|------|---------------|
| Gavali, Bhavesh | 5142901 | Scrum Master / Backend Developer | Auction Core Service |
| Bulathsinhalage, Praneeth | 5142927 | Backend Developer | Real-Time Communication (WebSockets) |
| Patel, Het Piyush | 5142994 | Backend Developer | Notification & Event Service |
| Randhawa, Prabsharan |  | DevOps / Backend Developer | Scheduler & Leader Election |
| Saini, Ankush |  | Frontend Developer | Feed & Search (Read Model) |

## ✨ Features

### 1. Auction Core Service
**Owner**: Bhavesh Gavali

- Create and manage auction listings
- Validate bids in real-time
- Update auction state across distributed nodes
- Prevent race conditions with optimistic locking
- Single-writer pattern for consistency

### 2. Real-Time Communication
**Owner**: Praneeth Bulathsinhalage

- WebSocket connections for live bidding
- Redis Pub/Sub for bid broadcasting
- Real-time updates to all connected clients
- Connection state management
- Graceful reconnection handling

### 3. Notification & Event Service
**Owner**: Het Piyush Patel

- Consume events from message queue (Kafka/Redis)
- Send user alerts for:
  - New bids on watched auctions
  - Auction ending soon
  - Auction won/lost notifications
- Email and in-app notification support
- Event logging and analytics

### 4. Scheduler & Leader Election
**Owner**: Prabsharan Randhawa

- Automated auction closure at expiry
- Leader election to prevent duplicate processing
- Distributed scheduling with fault tolerance
- Health checks and failover mechanisms
- Cron-based auction monitoring

### 5. Feed & Search (Frontend)
**Owner**: Ankush Saini

- Live auction feed with real-time updates
- Advanced search and filtering
- Auction details and bidding interface
- User dashboard and bid history
- Responsive design with Tailwind CSS

## 🏗️ Architecture

### System Architecture

```
┌─────────────────┐
│   React Client  │
│   (WebSocket)   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│         API Gateway / Load Balancer      │
└─────────────────────────────────────────┘
         │
         ├──────────┬──────────┬──────────┐
         ▼          ▼          ▼          ▼
    ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
    │Auction │ │WebSocket│ │Notif.  │ │Schedule│
    │Service │ │Service  │ │Service │ │Service │
    └───┬────┘ └───┬────┘ └───┬────┘ └───┬────┘
        │          │          │          │
        └──────────┴─────┬────┴──────────┘
                         ▼
              ┌──────────────────────┐
              │  Kafka / Redis Queue │
              └──────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
    ┌─────────┐    ┌─────────┐    ┌─────────┐
    │MongoDB  │    │ Redis   │    │ Leader  │
    │Replica  │    │ Cache   │    │Election │
    └─────────┘    └─────────┘    └─────────┘
```

### Communication Patterns

- **Inter-Service**: Kafka or Redis Pub/Sub for asynchronous event-driven communication
- **Client-Server**: WebSockets (Socket.io) for real-time bidding updates
- **Database**: MongoDB Replica Set for high availability and read scalability
- **Caching**: Redis for session management and real-time data

### Design Principles

- **Microservices Architecture**: Independent, loosely-coupled services
- **Event-Driven**: Services communicate through events and message queues
- **CQRS Pattern**: Separate read and write models for better performance
- **Eventually Consistent**: Balance between consistency and availability
- **Idempotent Operations**: Safe retry mechanisms for failed operations

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js (v16+)
- **Framework**: Express.js
- **Real-Time**: Socket.io
- **Message Queue**: Kafka (KafkaJS) / Redis Pub/Sub
- **Task Queue**: BullMQ
- **Database**: MongoDB with Mongoose ODM
- **Caching**: Redis
- **Leader Election**: Redis / etcd

### Frontend
- **Framework**: React 18+
- **Styling**: Tailwind CSS
- **State Management**: Redux Toolkit / Context API
- **WebSocket Client**: Socket.io-client
- **HTTP Client**: Axios
- **Build Tool**: Vite

### DevOps & Infrastructure
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Hosting**: Render / Railway (Free Tier)
- **Database Hosting**: MongoDB Atlas
- **Monitoring**: Morgan, Winston (Logging)

### Development Tools
- **Project Management**: GitHub Projects, Trello
- **Communication**: Slack
- **Version Control**: Git & GitHub
- **API Testing**: Postman / Thunder Client
- **Load Testing**: Artillery

## 💻 System Requirements

- **Node.js**: v16.0.0 or higher
- **Docker**: v20.10 or higher
- **Docker Compose**: v2.0 or higher
- **MongoDB**: v5.0 or higher (or MongoDB Atlas account)
- **Redis**: v6.0 or higher
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk Space**: 2GB minimum

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/BhaveshG-22/distributed-bidding-system.git
cd distributed-bidding-system
```

### 2. Environment Setup

Create `.env` files for each service:

**Backend Services (.env)**
```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/auction-db
MONGODB_REPLICA_SET=rs0

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Kafka (if using Kafka)
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=auction-service

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Service Ports
AUCTION_SERVICE_PORT=3001
WEBSOCKET_SERVICE_PORT=3002
NOTIFICATION_SERVICE_PORT=3003
SCHEDULER_SERVICE_PORT=3004

# Environment
NODE_ENV=development
```

**Frontend (.env)**
```env
VITE_API_BASE_URL=http://localhost:3001
VITE_WEBSOCKET_URL=http://localhost:3002
```

### 3. Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### 4. Manual Setup

**Install Dependencies**
```bash
# Install backend dependencies for all services
cd services/auction-service && npm install
cd ../websocket-service && npm install
cd ../notification-service && npm install
cd ../scheduler-service && npm install

# Install frontend dependencies
cd ../../client && npm install
```

**Start Services**
```bash
# Terminal 1: Start MongoDB (if running locally)
mongod --replSet rs0

# Terminal 2: Start Redis
redis-server

# Terminal 3: Start Kafka (if using Kafka)
# Follow Kafka quick start guide

# Terminal 4-7: Start each microservice
cd services/auction-service && npm run dev
cd services/websocket-service && npm run dev
cd services/notification-service && npm run dev
cd services/scheduler-service && npm run dev

# Terminal 8: Start frontend
cd client && npm run dev
```

### 5. Initialize MongoDB Replica Set

```bash
mongosh
> rs.initiate({
  _id: "rs0",
  members: [{ _id: 0, host: "localhost:27017" }]
})
```

## 📁 Project Structure

```
distributed-bidding-system/
├── services/
│   ├── auction-service/          # Core auction logic
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   ├── middleware/
│   │   │   └── app.js
│   │   ├── tests/
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   ├── websocket-service/        # Real-time communication
│   │   ├── src/
│   │   │   ├── handlers/
│   │   │   ├── pubsub/
│   │   │   └── server.js
│   │   └── package.json
│   │
│   ├── notification-service/     # Event notifications
│   │   ├── src/
│   │   │   ├── consumers/
│   │   │   ├── notifiers/
│   │   │   └── app.js
│   │   └── package.json
│   │
│   └── scheduler-service/        # Auction scheduling & leader election
│       ├── src/
│       │   ├── schedulers/
│       │   ├── election/
│       │   └── app.js
│       └── package.json
│
├── client/                       # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── store/
│   │   └── App.jsx
│   ├── public/
│   └── package.json
│
├── docker-compose.yml            # Container orchestration
├── .gitignore
├── README.md
└── docs/
    ├── API.md                    # API documentation
    ├── ARCHITECTURE.md           # Detailed architecture
    └── CONTRIBUTING.md           # Contribution guidelines
```

## 🔄 Development Workflow

### Sprint Structure
- **Sprint Length**: 2 weeks
- **Total Sprints**: 4
- **Stand-ups**: Twice per week (Tuesday & Friday, 8 PM)

### Sprint Deliverables

**Sprint 1** (Weeks 1-2)
- Setup project structure and repository
- Docker Compose configuration
- Base architecture implementation
- CI/CD pipeline setup

**Sprint 2** (Weeks 3-4)
- Implement core auction service
- WebSocket real-time communication
- Basic frontend auction listing

**Sprint 3** (Weeks 5-6)
- Add scheduler with leader election
- Notification service implementation
- Integration testing

**Sprint 4** (Weeks 7-8)
- Frontend integration
- Load testing and performance optimization
- Final documentation and demo preparation

### Git Workflow

1. Create feature branch from `main`
   ```bash
   git checkout -b feature/auction-core
   ```

2. Make changes and commit
   ```bash
   git add .
   git commit -m "feat: implement bid validation"
   ```

3. Push and create Pull Request
   ```bash
   git push origin feature/auction-core
   ```

4. Code review by at least one team member
5. Merge to `main` after approval

### Commit Convention
Follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

## 🧪 Testing

### Unit Tests
```bash
# Run tests for a specific service
cd services/auction-service
npm test

# Run with coverage
npm run test:coverage
```

### Integration Tests
```bash
# Run integration tests
npm run test:integration
```

### Load Testing
```bash
# Install Artillery
npm install -g artillery

# Run load test
artillery run tests/load/auction-load-test.yml
```

### End-to-End Tests
```bash
cd client
npm run test:e2e
```

## 📊 Evaluation Metrics

| Metric | Goal | How to Measure |
|--------|------|----------------|
| Latency | < 300ms per bid event | WebSocket round-trip test |
| Fault Recovery | < 5s recovery after node failure | Simulated crash test |
| Scalability | 100 concurrent users | Load test with Artillery |
| Consistency | 0 duplicate winners | Log verification per auction |

## 🚢 Deployment

### Docker Deployment
```bash
# Build all images
docker-compose build

# Deploy to production
docker-compose -f docker-compose.prod.yml up -d
```

### Environment-Specific Configs
- **Development**: `docker-compose.yml`
- **Production**: `docker-compose.prod.yml`

## 📅 Milestones

| Milestone | Description | Target Date |
|-----------|-------------|-------------|
| Proposal Submission | Submit for instructor approval | Oct 30, 2025 |
| Sprint 1 Completion | Setup base system + infrastructure | Nov 15, 2025 |
| Sprint 2 Completion | Add bid logic + real-time layer | Nov 30, 2025 |
| Mid-Semester Demo | Show live distributed bidding | Dec 10, 2025 |
| Final Submission | Submit full working system | Dec 20, 2025 |

## ⚠️ Risk Assessment & Mitigation

| Risk | Mitigation Strategy |
|------|-------------------|
| Kafka or Redis setup issues | Use Docker Compose for containerization |
| Data conflicts (duplicate winners) | Enforce single-writer model per auction |
| Node failure mid-bid | Kafka ensures replayable event delivery |
| Team delays or merge conflicts | Weekly Scrum meetings & Git branching strategy |
| Cloud hosting limitations | Optimize for free-tier resources (Render/Atlas) |

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for detailed guidelines.

## 📖 Documentation

- [API Documentation](docs/API.md)
- [Architecture Details](docs/ARCHITECTURE.md)
- [Contributing Guidelines](docs/CONTRIBUTING.md)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

**Scrum Master**: Gavali, Bhavesh - [GitHub](https://github.com/BhaveshG-22)

**Project Repository**: [https://github.com/BhaveshG-22/distributed-bidding-system](https://github.com/BhaveshG-22/distributed-bidding-system)

---

**Course**: Distributed Systems (COSC 4437)
**Instructor**: Palak Mejpara
**University**: [Your University Name]
**Semester**: Fall 2025
