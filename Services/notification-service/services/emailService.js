const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initialize();
  }

  initialize() {
    // Create transporter
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    console.log('✅ Email Service Initialized');
  }

  async sendEmail({ to, subject, html, text }) {
    try {
      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || 'Auction System <noreply@auction.com>',
        to,
        subject,
        text,
        html,
      });

      console.log(`📧 Email sent: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error('❌ Error sending email:', error);
      throw error;
    }
  }

  async sendBidNotification(user, auction, bid) {
    const subject = `New Bid on "${auction.title}"`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">New Bid Placed!</h2>
        <p>Hello ${user.username},</p>
        <p>A new bid has been placed on the auction you're watching:</p>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">${auction.title}</h3>
          <p><strong>New Bid Amount:</strong> $${bid.amount}</p>
          <p><strong>Total Bids:</strong> ${auction.totalBids}</p>
        </div>
        <p>Don't miss out! Place your bid now.</p>
        <a href="${process.env.FRONTEND_URL}/auctions/${auction._id}"
           style="display: inline-block; background-color: #3498db; color: white;
                  padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          View Auction
        </a>
      </div>
    `;

    await this.sendEmail({
      to: user.email,
      subject,
      html,
    });
  }

  async sendOutbidNotification(user, auction, newBid) {
    const subject = `You've been outbid on "${auction.title}"`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #e74c3c;">You've Been Outbid!</h2>
        <p>Hello ${user.username},</p>
        <p>Unfortunately, you've been outbid on:</p>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">${auction.title}</h3>
          <p><strong>New Highest Bid:</strong> $${newBid.amount}</p>
          <p><strong>Your Last Bid:</strong> $${auction.currentPrice}</p>
        </div>
        <p>Place a higher bid to stay in the race!</p>
        <a href="${process.env.FRONTEND_URL}/auctions/${auction._id}"
           style="display: inline-block; background-color: #e74c3c; color: white;
                  padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Bid Now
        </a>
      </div>
    `;

    await this.sendEmail({
      to: user.email,
      subject,
      html,
    });
  }

  async sendAuctionWonNotification(user, auction) {
    const subject = `Congratulations! You won "${auction.title}"`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #27ae60;">🎉 Congratulations!</h2>
        <p>Hello ${user.username},</p>
        <p>You won the auction:</p>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">${auction.title}</h3>
          <p><strong>Winning Bid:</strong> $${auction.currentPrice}</p>
        </div>
        <p>The seller will contact you soon to complete the transaction.</p>
        <a href="${process.env.FRONTEND_URL}/auctions/${auction._id}"
           style="display: inline-block; background-color: #27ae60; color: white;
                  padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          View Details
        </a>
      </div>
    `;

    await this.sendEmail({
      to: user.email,
      subject,
      html,
    });
  }

  async sendAuctionEndingSoonNotification(user, auction, timeRemaining) {
    const subject = `Auction Ending Soon: "${auction.title}"`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f39c12;">⏰ Auction Ending Soon!</h2>
        <p>Hello ${user.username},</p>
        <p>The auction you're watching is ending soon:</p>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">${auction.title}</h3>
          <p><strong>Current Price:</strong> $${auction.currentPrice}</p>
          <p><strong>Time Remaining:</strong> ${timeRemaining}</p>
        </div>
        <p>Don't miss your chance to bid!</p>
        <a href="${process.env.FRONTEND_URL}/auctions/${auction._id}"
           style="display: inline-block; background-color: #f39c12; color: white;
                  padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Bid Now
        </a>
      </div>
    `;

    await this.sendEmail({
      to: user.email,
      subject,
      html,
    });
  }
}

module.exports = new EmailService();
