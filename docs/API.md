# API Documentation

Base URL: `http://localhost:3001/api`

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register User

**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": {
    "_id": "64abc123...",
    "username": "johndoe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "balance": 1000
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Login

**POST** `/auth/login`

Authenticate a user and receive a JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": {
    "_id": "64abc123...",
    "username": "johndoe",
    "email": "john@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Get Profile

**GET** `/auth/profile`

Get current user's profile (requires authentication).

**Response:** `200 OK`
```json
{
  "user": {
    "_id": "64abc123...",
    "username": "johndoe",
    "email": "john@example.com",
    "balance": 1000
  }
}
```

---

### Update Profile

**PUT** `/auth/profile`

Update user profile (requires authentication).

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "avatar": "https://example.com/avatar.jpg"
}
```

**Response:** `200 OK`
```json
{
  "message": "Profile updated successfully",
  "user": {...}
}
```

---

## Auction Endpoints

### Get All Auctions

**GET** `/auctions`

Retrieve auctions with optional filters.

**Query Parameters:**
- `status` (optional): Filter by status (`active`, `ended`, `cancelled`)
- `category` (optional): Filter by category
- `search` (optional): Search in title and description
- `page` (default: 1): Page number
- `limit` (default: 20): Items per page
- `sortBy` (default: `endTime`): Sort field
- `order` (default: `asc`): Sort order (`asc`, `desc`)

**Response:** `200 OK`
```json
{
  "auctions": [
    {
      "_id": "64abc123...",
      "title": "Vintage Camera",
      "description": "Rare 1960s camera",
      "category": "Collectibles",
      "currentPrice": 150,
      "startingPrice": 100,
      "totalBids": 5,
      "status": "active",
      "endTime": "2025-12-01T12:00:00Z",
      "seller": {
        "_id": "64def456...",
        "username": "seller123"
      }
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "pages": 3
  }
}
```

---

### Get Auction by ID

**GET** `/auctions/:id`

Get detailed information about a specific auction.

**Response:** `200 OK`
```json
{
  "auction": {
    "_id": "64abc123...",
    "title": "Vintage Camera",
    "description": "Rare 1960s camera",
    "currentPrice": 150,
    "totalBids": 5,
    "seller": {...},
    "currentBidder": {...}
  },
  "recentBids": [
    {
      "_id": "64bid123...",
      "amount": 150,
      "bidder": {"username": "bidder1"},
      "timestamp": "2025-11-25T10:30:00Z"
    }
  ]
}
```

---

### Create Auction

**POST** `/auctions`

Create a new auction (requires authentication).

**Request Body:**
```json
{
  "title": "Vintage Camera",
  "description": "Rare 1960s camera in excellent condition",
  "category": "Collectibles",
  "startingPrice": 100,
  "reservePrice": 200,
  "bidIncrement": 10,
  "startTime": "2025-11-26T00:00:00Z",
  "endTime": "2025-12-01T12:00:00Z",
  "images": ["https://example.com/image1.jpg"]
}
```

**Response:** `201 Created`
```json
{
  "message": "Auction created successfully",
  "auction": {...}
}
```

---

### Update Auction

**PUT** `/auctions/:id`

Update auction details (only seller, no bids placed).

**Request Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "reservePrice": 250
}
```

**Response:** `200 OK`

---

### Cancel Auction

**DELETE** `/auctions/:id`

Cancel an auction (only seller, before it ends).

**Response:** `200 OK`
```json
{
  "message": "Auction cancelled successfully",
  "auction": {...}
}
```

---

### Get User's Auctions

**GET** `/auctions/user/my-auctions`

Get auctions created by the authenticated user.

**Query Parameters:**
- `status` (optional): Filter by status

**Response:** `200 OK`
```json
{
  "auctions": [...]
}
```

---

### Toggle Watchlist

**POST** `/auctions/:id/watch`

Add or remove auction from watchlist.

**Response:** `200 OK`
```json
{
  "message": "Added to watchlist",
  "isWatching": true
}
```

---

## Bid Endpoints

### Place Bid

**POST** `/bids/auction/:auctionId`

Place a bid on an auction (requires authentication).

**Request Body:**
```json
{
  "amount": 160
}
```

**Response:** `201 Created`
```json
{
  "message": "Bid placed successfully",
  "bid": {
    "_id": "64bid123...",
    "auction": "64abc123...",
    "bidder": {"username": "johndoe"},
    "amount": 160,
    "timestamp": "2025-11-25T11:00:00Z"
  },
  "auction": {
    "currentPrice": 160,
    "totalBids": 6
  }
}
```

**Error Responses:**
- `400 Bad Request`: Bid too low, insufficient balance
- `404 Not Found`: Auction not found
- `401 Unauthorized`: Not authenticated

---

### Get Auction Bids

**GET** `/bids/auction/:auctionId`

Get all bids for a specific auction.

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20)

**Response:** `200 OK`
```json
{
  "bids": [
    {
      "_id": "64bid123...",
      "amount": 160,
      "bidder": {"username": "johndoe"},
      "timestamp": "2025-11-25T11:00:00Z",
      "status": "accepted"
    }
  ],
  "pagination": {...}
}
```

---

### Get User's Bids

**GET** `/bids/user/my-bids`

Get all bids placed by the authenticated user.

**Response:** `200 OK`
```json
{
  "bids": [...]
}
```

---

### Get User's Active Bids

**GET** `/bids/user/active-bids`

Get auctions where the user is the current highest bidder.

**Response:** `200 OK`
```json
{
  "auctions": [
    {
      "_id": "64abc123...",
      "title": "Vintage Camera",
      "currentPrice": 160,
      "endTime": "2025-12-01T12:00:00Z",
      "seller": {...}
    }
  ]
}
```

---

## WebSocket Events

Connect to: `http://localhost:3002`

### Client Events (Emit)

#### Authenticate
```javascript
socket.emit('authenticate', userId);
```

#### Join Auction Room
```javascript
socket.emit('joinAuction', auctionId);
```

#### Leave Auction Room
```javascript
socket.emit('leaveAuction', auctionId);
```

---

### Server Events (Listen)

#### Bid Placed
```javascript
socket.on('bidPlaced', (data) => {
  // data: { auctionId, bidder, amount, timestamp }
});
```

#### Auction Ended
```javascript
socket.on('auctionEnded', (data) => {
  // data: { auctionId, winner, finalPrice }
});
```

#### Auction Ending Soon
```javascript
socket.on('auctionEndingSoon', (data) => {
  // data: { auctionId, timeRemaining }
});
```

#### Outbid Notification
```javascript
socket.on('outbid', (data) => {
  // data: { auctionId, newBidder, amount }
});
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation Error",
  "details": ["Field is required"]
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid authentication token"
}
```

### 403 Forbidden
```json
{
  "error": "Not authorized to perform this action"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error"
}
```

---

## Rate Limiting

Currently, there is no rate limiting implemented. In production, consider implementing rate limiting to prevent abuse.

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- Currency amounts are in USD
- Auction statuses: `draft`, `active`, `ended`, `cancelled`
- Bid statuses: `pending`, `accepted`, `rejected`, `outbid`
