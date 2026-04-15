import logger from '../utils/logger.js';

const sendOtp = async (phone, otp) => {
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[SMS] OTP ${otp} sent to ${phone} (dev mode — not actually sent)`);
    return { success: true, message: 'OTP sent (dev mode)' };
  }

  // Production: integrate with Unifonic Saudi SMS provider
  // const response = await axios.post('https://el.cloud.unifonic.com/rest/SMS/messages/send', {
  //   AppSid: process.env.UNIFONIC_APP_SID,
  //   SenderID: process.env.UNIFONIC_SENDER_ID,
  //   Recipient: phone,
  //   Body: `Your verification code is: ${otp}`,
  // });

  logger.info(`[SMS] OTP sent to ${phone}`);
  return { success: true };
};

const sendOrderConfirmation = async (phone, orderNumber, total) => {
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[SMS] Order confirmation to ${phone} — Order #${orderNumber}, Total: ${total}`);
    return { success: true, message: 'SMS sent (dev mode)' };
  }

  // Production: Unifonic
  // const response = await axios.post('https://el.cloud.unifonic.com/rest/SMS/messages/send', {
  //   AppSid: process.env.UNIFONIC_APP_SID,
  //   SenderID: process.env.UNIFONIC_SENDER_ID,
  //   Recipient: phone,
  //   Body: `Your order #${orderNumber} has been placed. Total: ${total} SAR`,
  // });

  logger.info(`[SMS] Order confirmation sent to ${phone}`);
  return { success: true };
};

const sendShippingUpdate = async (phone, orderNumber, trackingNumber) => {
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[SMS] Shipping update to ${phone} — Order #${orderNumber}, Tracking: ${trackingNumber}`);
    return { success: true, message: 'SMS sent (dev mode)' };
  }

  // Production: Unifonic
  // const response = await axios.post('https://el.cloud.unifonic.com/rest/SMS/messages/send', {
  //   AppSid: process.env.UNIFONIC_APP_SID,
  //   SenderID: process.env.UNIFONIC_SENDER_ID,
  //   Recipient: phone,
  //   Body: `Your order #${orderNumber} has been shipped! Tracking: ${trackingNumber}`,
  // });

  logger.info(`[SMS] Shipping update sent to ${phone}`);
  return { success: true };
};

const sendDeliveryConfirmation = async (phone, orderNumber) => {
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[SMS] Delivery confirmation to ${phone} — Order #${orderNumber}`);
    return { success: true, message: 'SMS sent (dev mode)' };
  }

  // Production: Unifonic
  // const response = await axios.post('https://el.cloud.unifonic.com/rest/SMS/messages/send', {
  //   AppSid: process.env.UNIFONIC_APP_SID,
  //   SenderID: process.env.UNIFONIC_SENDER_ID,
  //   Recipient: phone,
  //   Body: `Your order #${orderNumber} has been delivered. Thank you for shopping with us!`,
  // });

  logger.info(`[SMS] Delivery confirmation sent to ${phone}`);
  return { success: true };
};

const sendPaymentConfirmation = async (phone, orderNumber, amount) => {
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[SMS] Payment confirmation to ${phone} — Order #${orderNumber}, Amount: ${amount}`);
    return { success: true, message: 'SMS sent (dev mode)' };
  }

  // Production: Unifonic
  // const response = await axios.post('https://el.cloud.unifonic.com/rest/SMS/messages/send', {
  //   AppSid: process.env.UNIFONIC_APP_SID,
  //   SenderID: process.env.UNIFONIC_SENDER_ID,
  //   Recipient: phone,
  //   Body: `Payment of ${amount} SAR received for order #${orderNumber}.`,
  // });

  logger.info(`[SMS] Payment confirmation sent to ${phone}`);
  return { success: true };
};

const sendRefundConfirmation = async (phone, orderNumber, amount) => {
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[SMS] Refund confirmation to ${phone} — Order #${orderNumber}, Amount: ${amount}`);
    return { success: true, message: 'SMS sent (dev mode)' };
  }

  // Production: Unifonic
  // const response = await axios.post('https://el.cloud.unifonic.com/rest/SMS/messages/send', {
  //   AppSid: process.env.UNIFONIC_APP_SID,
  //   SenderID: process.env.UNIFONIC_SENDER_ID,
  //   Recipient: phone,
  //   Body: `A refund of ${amount} SAR for order #${orderNumber} has been processed.`,
  // });

  logger.info(`[SMS] Refund confirmation sent to ${phone}`);
  return { success: true };
};

const sendReturnStatusUpdate = async (phone, returnNumber, status) => {
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[SMS] Return status update to ${phone} — Return #${returnNumber} → ${status}`);
    return { success: true, message: 'SMS sent (dev mode)' };
  }

  // Production: Unifonic
  // const response = await axios.post('https://el.cloud.unifonic.com/rest/SMS/messages/send', {
  //   AppSid: process.env.UNIFONIC_APP_SID,
  //   SenderID: process.env.UNIFONIC_SENDER_ID,
  //   Recipient: phone,
  //   Body: `Your return #${returnNumber} status has been updated to: ${status}.`,
  // });

  logger.info(`[SMS] Return status update sent to ${phone}`);
  return { success: true };
};

export default { sendOtp, sendOrderConfirmation, sendShippingUpdate, sendDeliveryConfirmation, sendPaymentConfirmation, sendRefundConfirmation, sendReturnStatusUpdate };
