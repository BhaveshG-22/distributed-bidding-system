const { Kafka } = require('kafkajs');

class KafkaClient {
  constructor() {
    this.kafka = null;
    this.producer = null;
    this.admin = null;
  }

  initialize() {
    const brokers = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');

    this.kafka = new Kafka({
      clientId: process.env.SERVICE_NAME || 'auction-service',
      brokers: brokers,
      retry: {
        initialRetryTime: 100,
        retries: 8,
      },
    });

    this.admin = this.kafka.admin();
    return this.kafka;
  }

  async createProducer() {
    if (!this.kafka) this.initialize();

    this.producer = this.kafka.producer();
    await this.producer.connect();
    console.log('✅ Kafka Producer Connected');
    return this.producer;
  }

  async createConsumer(groupId, topics) {
    if (!this.kafka) this.initialize();

    const consumer = this.kafka.consumer({ groupId });
    await consumer.connect();
    await consumer.subscribe({ topics, fromBeginning: false });
    console.log(`✅ Kafka Consumer Connected to topics: ${topics.join(', ')}`);
    return consumer;
  }

  async sendMessage(topic, message) {
    if (!this.producer) {
      await this.createProducer();
    }

    try {
      await this.producer.send({
        topic,
        messages: [
          {
            key: message.key || null,
            value: JSON.stringify(message.value),
            headers: message.headers || {},
          },
        ],
      });
    } catch (error) {
      console.error('❌ Error sending Kafka message:', error);
      throw error;
    }
  }

  async disconnect() {
    if (this.producer) await this.producer.disconnect();
    if (this.admin) await this.admin.disconnect();
  }
}

module.exports = new KafkaClient();
