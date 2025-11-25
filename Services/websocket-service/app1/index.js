const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const kafka = require("kafka-node");

const PORT = process.env.PORT || 8080;
const KAFKA_SERVERS = process.env.KAFKA_BOOTSTRAP_SERVERS;
const TOPIC = process.env.KAFKA_TOPIC;

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

// Kafka consumer
const kafkaClient = new kafka.KafkaClient({ kafkaHost: KAFKA_SERVERS });
const consumer = new kafka.Consumer(
  kafkaClient,
  [{ topic: TOPIC }],
  { autoCommit: true }
);

consumer.on("message", (message) => {
  try {
    const event = JSON.parse(message.value);
    const auctionId = event.auctionId;
    console.log("📩 Received from Kafka:", event);

    if (!auctionId) return;
    io.to(`auction:${auctionId}`).emit("bidUpdated", event);
    console.log(`📡 Broadcast to room auction:${auctionId}`);
  } catch (err) {
    console.error("Failed to parse Kafka message", err);
  }
});

// WebSocket connections
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);

  socket.on("joinAuction", (auctionId) => {
    const room = `auction:${auctionId}`;
    socket.join(room);
    console.log(`Socket ${socket.id} joined ${room}`);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`WebSocket service listening on port ${PORT}`);
});
