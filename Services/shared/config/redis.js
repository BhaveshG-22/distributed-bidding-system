const Redis = require('ioredis');

class RedisClient {
  constructor() {
    this.client = null;
    this.pubClient = null;
    this.subClient = null;
  }

  connect() {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    };

    this.client = new Redis(redisConfig);
    this.pubClient = new Redis(redisConfig);
    this.subClient = new Redis(redisConfig);

    this.client.on('connect', () => {
      console.log('✅ Redis Client Connected');
    });

    this.client.on('error', (err) => {
      console.error('❌ Redis Client Error:', err);
    });

    return {
      client: this.client,
      pubClient: this.pubClient,
      subClient: this.subClient,
    };
  }

  async disconnect() {
    if (this.client) await this.client.quit();
    if (this.pubClient) await this.pubClient.quit();
    if (this.subClient) await this.subClient.quit();
  }
}

module.exports = new RedisClient();
