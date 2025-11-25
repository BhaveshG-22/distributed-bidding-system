const Notification = require('../../shared/models/Notification');
const User = require('../../shared/models/User');

class NotificationService {
  async createNotification(userId, type, title, message, metadata = {}) {
    try {
      const notification = await Notification.create({
        user: userId,
        type,
        title,
        message,
        metadata,
      });

      console.log(`✅ Notification created for user ${userId}: ${type}`);
      return notification;
    } catch (error) {
      console.error('❌ Error creating notification:', error);
      throw error;
    }
  }

  async createBidNotification(userId, auction, bid) {
    return this.createNotification(
      userId,
      'bid_placed',
      'New Bid Placed',
      `A new bid of $${bid.amount} was placed on "${auction.title}"`,
      {
        auction: auction._id,
        bid: bid._id,
        amount: bid.amount,
      }
    );
  }

  async createOutbidNotification(userId, auction, newBid) {
    return this.createNotification(
      userId,
      'bid_outbid',
      'You\'ve Been Outbid',
      `You've been outbid on "${auction.title}". New bid: $${newBid.amount}`,
      {
        auction: auction._id,
        newBid: newBid._id,
        amount: newBid.amount,
      }
    );
  }

  async createAuctionWonNotification(userId, auction) {
    return this.createNotification(
      userId,
      'auction_won',
      'Auction Won!',
      `Congratulations! You won "${auction.title}" for $${auction.currentPrice}`,
      {
        auction: auction._id,
        finalPrice: auction.currentPrice,
      }
    );
  }

  async createAuctionLostNotification(userId, auction) {
    return this.createNotification(
      userId,
      'auction_lost',
      'Auction Ended',
      `The auction "${auction.title}" has ended. You were outbid.`,
      {
        auction: auction._id,
        finalPrice: auction.currentPrice,
      }
    );
  }

  async createAuctionEndingSoonNotification(userId, auction, timeRemaining) {
    return this.createNotification(
      userId,
      'auction_ending_soon',
      'Auction Ending Soon',
      `"${auction.title}" is ending in ${timeRemaining}`,
      {
        auction: auction._id,
        timeRemaining,
      }
    );
  }

  async getUserNotifications(userId, filters = {}) {
    const query = { user: userId };

    if (filters.isRead !== undefined) {
      query.isRead = filters.isRead;
    }

    const notifications = await Notification.find(query)
      .populate('auction', 'title currentPrice')
      .sort({ createdAt: -1 })
      .limit(filters.limit || 50);

    return notifications;
  }

  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    return notification;
  }

  async markAllAsRead(userId) {
    await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  }
}

module.exports = new NotificationService();
