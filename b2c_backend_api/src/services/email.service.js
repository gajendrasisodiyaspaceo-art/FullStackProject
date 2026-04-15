import emailConfig from '../config/email.js';
import logger from '../utils/logger.js';

const sendMail = async (to, subject, html) => {
  try {
    const info = await emailConfig.transporter.sendMail({
      from: emailConfig.fromEmail,
      to,
      subject,
      html,
    });
    logger.info(`[Email] Sent to ${to} — messageId: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    logger.error(`[Email] Failed to send to ${to}: ${error.message}`);
    throw error;
  }
};

const sendPasswordReset = async (email, token) => {
  const resetUrl = `b2cstore://reset-password?token=${token}`;
  const subject = 'Password Reset Request';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Password Reset</h2>
      <p>You requested a password reset. Click the button below to reset your password:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">Reset Password</a>
      <p style="color: #666; font-size: 14px;">If you didn't request this, please ignore this email.</p>
      <p style="color: #666; font-size: 12px;">This link expires in 1 hour.</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendWelcomeEmail = async (email, firstName) => {
  const subject = 'Welcome to B2C Store!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome, ${firstName}!</h2>
      <p>Thank you for joining B2C Store. We're excited to have you on board.</p>
      <p>Start exploring our products and enjoy shopping!</p>
      <a href="${process.env.CLIENT_URL}" style="display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">Start Shopping</a>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendOrderConfirmation = async (email, order) => {
  const itemsHtml = (order.items || []).map(item =>
    `<tr>
      <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.name || item.productName || 'Product'}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${item.price} ${order.currency || ''}</td>
    </tr>`
  ).join('');

  const subject = `Order Confirmed — #${order.orderNumber}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Order Confirmed!</h2>
      <p>Your order <strong>#${order.orderNumber}</strong> has been placed successfully.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
        <thead>
          <tr style="background-color: #f5f5f5;">
            <th style="padding: 8px; text-align: left;">Item</th>
            <th style="padding: 8px; text-align: center;">Qty</th>
            <th style="padding: 8px; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <p style="font-size: 18px; font-weight: bold;">Total: ${order.total} ${order.currency || ''}</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendOrderStatusUpdate = async (email, order, newStatus) => {
  const subject = `Order #${order.orderNumber} — Status Update`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Order Status Update</h2>
      <p>Your order <strong>#${order.orderNumber}</strong> status has been updated to:</p>
      <p style="font-size: 20px; font-weight: bold; color: #4CAF50; padding: 12px; background: #f5f5f5; border-radius: 4px; text-align: center;">${newStatus}</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendPaymentConfirmation = async (email, order, payment) => {
  const subject = `Payment Received — Order #${order.orderNumber}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Payment Confirmed</h2>
      <p>We've received your payment for order <strong>#${order.orderNumber}</strong>.</p>
      <table style="margin: 16px 0;">
        <tr><td style="padding: 4px 16px 4px 0; color: #666;">Amount:</td><td><strong>${payment.amount}</strong></td></tr>
        <tr><td style="padding: 4px 16px 4px 0; color: #666;">Method:</td><td>${payment.method}</td></tr>
      </table>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendShippingNotification = async (email, order) => {
  const trackingHtml = order.courierTrackingUrl
    ? `<a href="${order.courierTrackingUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">Track Package</a>`
    : '';

  const subject = `Your Order #${order.orderNumber} Has Shipped!`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Your Order Has Shipped!</h2>
      <p>Order <strong>#${order.orderNumber}</strong> is on its way.</p>
      <table style="margin: 16px 0;">
        <tr><td style="padding: 4px 16px 4px 0; color: #666;">Courier:</td><td>${order.courierName || 'N/A'}</td></tr>
        <tr><td style="padding: 4px 16px 4px 0; color: #666;">Tracking #:</td><td><strong>${order.trackingNumber || 'N/A'}</strong></td></tr>
      </table>
      ${trackingHtml}
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendDeliveryConfirmation = async (email, order) => {
  const subject = `Order #${order.orderNumber} Delivered!`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Order Delivered!</h2>
      <p>Your order <strong>#${order.orderNumber}</strong> has been delivered successfully.</p>
      <p>We hope you enjoy your purchase. If you have any issues, please contact our support team.</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendRefundConfirmation = async (email, order, amount) => {
  const subject = `Refund Processed — Order #${order.orderNumber}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Refund Processed</h2>
      <p>A refund of <strong>${amount} ${order.currency || ''}</strong> has been processed for order <strong>#${order.orderNumber}</strong>.</p>
      <p style="color: #666;">Please allow 5-10 business days for the refund to appear in your account.</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendReturnConfirmation = async (email, returnRequest, orderNumber) => {
  const subject = `Return Request Confirmed — #${returnRequest.returnNumber}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Return Request Received</h2>
      <p>Your return request <strong>#${returnRequest.returnNumber}</strong> for order <strong>#${orderNumber}</strong> has been received.</p>
      <p>We'll review your request and get back to you shortly.</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendReturnStatusUpdate = async (email, returnNumber, status) => {
  const subject = `Return #${returnNumber} — Status Update`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Return Status Update</h2>
      <p>Your return <strong>#${returnNumber}</strong> status has been updated to:</p>
      <p style="font-size: 20px; font-weight: bold; color: #4CAF50; padding: 12px; background: #f5f5f5; border-radius: 4px; text-align: center;">${status}</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendReviewApproval = async (email, productName) => {
  const subject = 'Your Review Has Been Approved!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Review Approved!</h2>
      <p>Your review for <strong>${productName}</strong> has been approved and is now visible to other customers.</p>
      <p>Thank you for sharing your feedback!</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendReviewRejection = async (email, productName) => {
  const subject = 'Review Update';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Review Update</h2>
      <p>Unfortunately, your review for <strong>${productName}</strong> could not be published as it didn't meet our community guidelines.</p>
      <p>Feel free to submit a new review that follows our guidelines.</p>
    </div>
  `;
  return sendMail(email, subject, html);
};

const sendPaymentFailed = async (email, order) => {
  const subject = `Payment Failed — Order #${order.orderNumber}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #cc0000;">Payment Failed</h2>
      <p>The payment for order <strong>#${order.orderNumber}</strong> could not be processed.</p>
      <p>Please try again or use a different payment method.</p>
      <a href="${process.env.CLIENT_URL}/orders/${order.orderNumber}" style="display: inline-block; padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">Retry Payment</a>
    </div>
  `;
  return sendMail(email, subject, html);
};

export default {
  sendPasswordReset,
  sendWelcomeEmail,
  sendOrderConfirmation,
  sendOrderStatusUpdate,
  sendPaymentConfirmation,
  sendShippingNotification,
  sendDeliveryConfirmation,
  sendRefundConfirmation,
  sendReturnConfirmation,
  sendReturnStatusUpdate,
  sendReviewApproval,
  sendReviewRejection,
  sendPaymentFailed,
};
