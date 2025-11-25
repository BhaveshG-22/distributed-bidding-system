# Real-Time Distributed Auction System

![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-green)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

A scalable, event-driven distributed auction platform built with the MERN stack, enabling real-time bidding with fault tolerance, concurrency control, and automated auction management.

**Course**: Distributed Systems (COSC 4437) | **Instructor**: Palak Mejpara | **Semester**: Fall 2025

---

## Table of Contents

- [Overview](#overview)
- [Team](#team)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Distributed Systems Concepts](#distributed-systems-concepts)
- [Milestones](#milestones)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

The Real-Time Distributed Auction System demonstrates core distributed systems concepts:

- **Scalability**: Horizontal scaling of microservices
- **Fault Tolerance**: Queue-based communication ensures no data loss
- **Concurrency**: Real-time bid updates via WebSockets with optimistic locking
- **Consistency**: Single-writer model prevents duplicate auction winners
- **Coordination**: Leader election for synchronized auction closure

Users can participate in live bidding events with real-time updates, automated notifications, and reliable bid synchronization across distributed nodes.

---

## Team

| Member Name | Student ID | Role | Feature Owned |
|-------------|-----------|------|---------------|
| Gavali, Bhavesh | 5142901 | Scrum Master / Backend Developer | Auction Core Service |
| Bulathsinhalage, Praneeth | 5142927 | Backend Developer | Real-Time Communication (WebSockets) |
| Patel, Het Piyush | 5142994 | Backend Developer | Notification & Event Service |
| Randhawa, Prabsharan | TBD | DevOps / Backend Developer | Scheduler & Leader Election |
| Saini, Ankush | TBD | Frontend Developer | Feed & Search (Read Model) |

---

## Features

### 1. Auction Core Service (Bhavesh Gavali)
- ✅ Complete CRUD operations for auctions
- ✅ Bid validation and processing with transactions
- ✅ MongoDB models (User, Auction, Bid, Notification)
- ✅ JWT authentication and authorization
- ✅ Single-writer pattern for consistency
- ✅ Optimistic locking with version control
- ✅ Winner determination logic

### 2. Real-Time Communication (Praneeth Bulathsinhalage)
- ✅ WebSocket connections for live bidding (Socket.io)
- ✅ Redis Pub/Sub for bid broadcasting across instances
- ✅ Room-based auction subscriptions
- ✅ Real-time updates to all connected clients
- ✅ Connection state management
- ✅ Graceful reconnection handling

### 3. Notification & Event Service (Het Piyush Patel)
- ✅ Kafka consumer for event processing
- ✅ Email notifications (NodeMailer)
- ✅ In-app notifications stored in MongoDB
- ✅ Event types: bid placed, outbid, auction won/lost, ending soon
- ✅ HTML email templates
- ✅ Event logging

### 4. Scheduler & Leader Election (Prabsharan Randhawa)
- ✅ Automated auction closure at expiry
- ✅ Redis-based leader election with heartbeat
- ✅ Distributed scheduling with fault tolerance
- ✅ Health checks and failover mechanisms
- ✅ Auction ending soon notifications (15 min warning)
- ✅ Automatic activation of pending auctions

### 5. Frontend React App (Ankush Saini)
- ✅ Live auction feed with real-time updates
- ✅ Search and category filtering
- ✅ Auction details with bid history
- ✅ Real-time bid placement
- ✅ User dashboard (my auctions, my bids)
- ✅ Responsive design with Tailwind CSS
- ✅ WebSocket integration for live updates

---

## Architecture

```
┌─────────────────┐
│   React Client  │ ◄──── Real-time Updates via WebSocket
│   (Port 3000)   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│         Auction Service (3001)          │  ◄─── REST API
│  • User Auth (JWT)                      │
│  • Auction CRUD                         │
│  • Bid Processing (Transactions)        │
└─────────────────────────────────────────┘
         │
         ├──────────┬──────────┬──────────┐
         ▼          ▼          ▼          ▼
    ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
    │WebSocket│ │Notific.│ │Schedule│ │ Kafka  │
    │Service │ │Service │ │Service │ │        │
    │(3002)  │ │(3003)  │ │(3004)  │ │(9092)  │
    └───┬────┘ └───┬────┘ └───┬────┘ └───┬────┘
        │          │          │          │
        │    Redis Pub/Sub    │    Leader Election
        └──────────┴─────┬────┴──────────┘
                         ▼
              ┌──────────────────────┐
              │  MongoDB + Redis     │
              │  (27017)   (6379)    │
              └──────────────────────┘
```

### Communication Patterns

- **Client ↔ API**: REST (HTTP/JSON)
- **Client ↔ WebSocket**: Socket.io (real-time bidding)
- **Services ↔ Services**: Kafka (event-driven messaging)
- **WebSocket Instances**: Redis Pub/Sub (horizontal scaling)
- **Scheduler Coordination**: Redis (leader election)

---

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Real-Time**: Socket.io
- **Message Queue**: Kafka (KafkaJS)
- **Database**: MongoDB 6.0 with Mongoose
- **Cache**: Redis 7 (ioredis)
- **Authentication**: JWT (jsonwebtoken, bcryptjs)
- **Email**: Nodemailer
- **Logging**: Winston, Morgan

### Frontend
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **WebSocket Client**: Socket.io-client
- **Build Tool**: Vite
- **Notifications**: React Hot Toast

### DevOps
- **Containerization**: Docker & Docker Compose
- **Process Management**: PM2 (production)
- **Version Control**: Git & GitHub

---

## Quick Start

### Prerequisites

- Docker & Docker Compose (recommended)
- Node.js 16+ and npm (for local development)
- Git

### Option 1: Docker (Recommended)

```bash
# Clone repository
git clone https://github.com/BhaveshG-22/distributed-bidding-system.git
cd distributed-bidding-system

# Copy environment file
cp .env.example .env

# Edit .env and update JWT_SECRET and email settings

# Start all services
docker-compose up --build

# In a new terminal, initialize MongoDB replica set
docker exec -it mongo mongosh
> rs.initiate({_id: "rs0", members: [{_id: 0, host: "mongo:27017"}]})
> exit
```

**Access the application:**
- Frontend: http://localhost:3000
- API: http://localhost:3001/api
- WebSocket: http://localhost:3002

### Option 2: Manual Setup

See [docs/SETUP.md](docs/SETUP.md) for detailed manual installation instructions.

---

## Project Structure

```
distributed-bidding-system/
├── Services/
│   ├── shared/                    # Shared utilities
│   │   ├── config/               # Database, Redis, Kafka clients
│   │   ├── middleware/           # Auth, error handlers
│   │   ├── models/               # MongoDB schemas
│   │   └── utils/                # Logging, helpers
│   │
│   ├── auction-service/          # Core auction logic
│   │   ├── controllers/          # Request handlers
│   │   ├── routes/               # API routes
│   │   ├── app.js                # Express app
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── websocket-service/        # Real-time communication
│   │   ├── server.js             # Socket.io + Redis Pub/Sub
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── notification-service/     # Email & notifications
│   │   ├── services/             # Email & notification logic
│   │   ├── app.js
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   └── scheduler-service/        # Auction scheduling
│       ├── services/             # Leader election, scheduler
│       ├── app.js
│       ├── package.json
│       └── Dockerfile
│
├── client/                        # React frontend
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── pages/                # Route pages
│   │   ├── services/             # API & WebSocket clients
│   │   ├── store/                # Zustand state management
│   │   └── App.jsx
│   ├── package.json
│   └── Dockerfile
│
├── docs/
│   ├── API.md                    # API documentation
│   └── SETUP.md                  # Setup guide
│
├── docker-compose.yml            # Container orchestration
├── .env.example                  # Environment template
├── .gitignore
└── README.md
```

---

## API Documentation

See [docs/API.md](docs/API.md) for complete API reference including:

- Authentication endpoints (register, login, profile)
- Auction endpoints (CRUD, search, watchlist)
- Bid endpoints (place bid, bid history)
- WebSocket events (real-time updates)
- Error responses

**Quick Example:**

```bash
# Register user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'

# Create auction (requires token)
curl -X POST http://localhost:3001/api/auctions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Vintage Camera",
    "description": "Rare 1960s camera",
    "category": "Collectibles",
    "startingPrice": 100,
    "bidIncrement": 10,
    "startTime": "2025-11-26T00:00:00Z",
    "endTime": "2025-12-01T12:00:00Z"
  }'
```

---

## Testing

### Health Checks

```bash
# Check all services
curl http://localhost:3001/health  # Auction Service
curl http://localhost:3002/health  # WebSocket Service
curl http://localhost:3003/health  # Notification Service
curl http://localhost:3004/health  # Scheduler Service

# Check scheduler leader status
curl http://localhost:3004/status
```

### Load Testing

```bash
# Install Artillery
npm install -g artillery

# Run load test (create a test file)
artillery quick --count 10 --num 50 http://localhost:3001/health
```

### Manual Testing

1. Register a user at http://localhost:3000/register
2. Login at http://localhost:3000/login
3. Create an auction at http://localhost:3000/create-auction
4. Open auction details in multiple browser tabs
5. Place bids and observe real-time updates
6. Check MongoDB for bid records and email notifications

---

## Distributed Systems Concepts

### 1. Scalability
- Microservices architecture allows horizontal scaling
- Each service can scale independently based on load
- Redis Pub/Sub enables multiple WebSocket instances

### 2. Fault Tolerance
- Kafka ensures message persistence and replayability
- MongoDB replica set provides data redundancy
- Leader election ensures scheduler failover

### 3. Consistency
- Single-writer pattern prevents duplicate winners
- Optimistic locking with version control for auctions
- MongoDB transactions for atomic bid processing

### 4. Concurrency
- Real-time bid updates via WebSocket
- Multiple users can bid simultaneously
- Race conditions prevented by database transactions

### 5. Coordination
- Redis-based leader election for scheduler
- Only one scheduler instance processes expiring auctions
- Heartbeat mechanism for failure detection

---

## Evaluation Metrics

| Metric | Goal | How to Measure |
|--------|------|----------------|
| Latency | < 300ms per bid event | WebSocket round-trip test |
| Fault Recovery | < 5s recovery after node failure | Simulated crash test |
| Scalability | 100 concurrent users | Load test with Artillery |
| Consistency | 0 duplicate winners | Log verification per auction |

---

## Milestones

| Milestone | Description | Target Date | Status |
|-----------|-------------|-------------|--------|
| Proposal Submission | Submit for instructor approval | Oct 30, 2025 | ✅ Complete |
| Sprint 1 Completion | Setup base system + infrastructure | Nov 15, 2025 | ✅ Complete |
| Sprint 2 Completion | Add bid logic + real-time layer | Nov 30, 2025 | ✅ Complete |
| Mid-Semester Demo | Show live distributed bidding | Dec 10, 2025 | 🔄 In Progress |
| Final Submission | Submit full working system | Dec 20, 2025 | 🔄 In Progress |

---

## Contributing

This is an academic project. For team members:

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "feat: add some feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Create Pull Request
5. Get code review from at least one team member
6. Merge after approval

**Commit Convention**: Use [Conventional Commits](https://www.conventionalcommits.org/)

---

## License

MIT License - see LICENSE file for details

---

## Contact

**Scrum Master**: Gavali, Bhavesh
**Repository**: https://github.com/BhaveshG-22/distributed-bidding-system
**Course**: Distributed Systems (COSC 4437)
**Instructor**: Palak Mejpara
**Semester**: Fall 2025

---

**Built with ❤️ by Project Group 4**
