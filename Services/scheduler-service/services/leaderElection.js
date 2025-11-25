const Redis = require('ioredis');

class LeaderElection {
  constructor(redisClient, nodeId) {
    this.redis = redisClient;
    this.nodeId = nodeId || `scheduler-${process.pid}-${Date.now()}`;
    this.leaderKey = 'auction:scheduler:leader';
    this.heartbeatKey = `auction:scheduler:heartbeat:${this.nodeId}`;
    this.isLeader = false;
    this.leadershipCheckInterval = null;
    this.heartbeatInterval = null;
    this.ttl = 10; // Leader lock TTL in seconds
  }

  async start() {
    console.log(`🗳️  Starting leader election for node: ${this.nodeId}`);

    // Try to become leader immediately
    await this.tryBecomeLeader();

    // Check leadership every 3 seconds
    this.leadershipCheckInterval = setInterval(async () => {
      await this.tryBecomeLeader();
    }, 3000);

    // Send heartbeat every 2 seconds if leader
    this.heartbeatInterval = setInterval(async () => {
      if (this.isLeader) {
        await this.sendHeartbeat();
      }
    }, 2000);
  }

  async tryBecomeLeader() {
    try {
      // Try to set the leader key with NX (only if not exists) and EX (expiration)
      const result = await this.redis.set(
        this.leaderKey,
        this.nodeId,
        'EX',
        this.ttl,
        'NX'
      );

      if (result === 'OK') {
        if (!this.isLeader) {
          console.log(`👑 Node ${this.nodeId} became the LEADER`);
          this.isLeader = true;
        }
        return true;
      } else {
        // Check if current leader
        const currentLeader = await this.redis.get(this.leaderKey);

        if (currentLeader === this.nodeId) {
          // We're still the leader, extend the lock
          await this.redis.expire(this.leaderKey, this.ttl);
          this.isLeader = true;
          return true;
        } else {
          if (this.isLeader) {
            console.log(`👥 Node ${this.nodeId} is now a FOLLOWER`);
            this.isLeader = false;
          }
          return false;
        }
      }
    } catch (error) {
      console.error('Error in leader election:', error);
      this.isLeader = false;
      return false;
    }
  }

  async sendHeartbeat() {
    try {
      await this.redis.setex(this.heartbeatKey, this.ttl, Date.now());

      // Extend leader lock
      const currentLeader = await this.redis.get(this.leaderKey);
      if (currentLeader === this.nodeId) {
        await this.redis.expire(this.leaderKey, this.ttl);
      }
    } catch (error) {
      console.error('Error sending heartbeat:', error);
    }
  }

  async resignLeadership() {
    if (this.isLeader) {
      const currentLeader = await this.redis.get(this.leaderKey);

      if (currentLeader === this.nodeId) {
        await this.redis.del(this.leaderKey);
        console.log(`👋 Node ${this.nodeId} resigned from leadership`);
      }

      this.isLeader = false;
    }
  }

  async stop() {
    console.log(`🛑 Stopping leader election for node: ${this.nodeId}`);

    if (this.leadershipCheckInterval) {
      clearInterval(this.leadershipCheckInterval);
    }

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    await this.resignLeadership();
    await this.redis.del(this.heartbeatKey);
  }

  getIsLeader() {
    return this.isLeader;
  }

  getNodeId() {
    return this.nodeId;
  }
}

module.exports = LeaderElection;
