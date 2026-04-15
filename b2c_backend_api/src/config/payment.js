// Payment configuration — stub for Phase 1
// Will integrate with payment gateway

const paymentConfig = {
  provider: process.env.PAYMENT_PROVIDER || '',
  apiKey: process.env.PAYMENT_API_KEY || '',
  secretKey: process.env.PAYMENT_SECRET_KEY || '',
  sandbox: process.env.NODE_ENV !== 'production',
};

export default paymentConfig;
