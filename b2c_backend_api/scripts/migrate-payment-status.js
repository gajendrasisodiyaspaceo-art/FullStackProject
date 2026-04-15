import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import Order from '../src/models/Order.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../src/utils/constants.js';

const PAID_STATUSES = [
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.PROCESSING,
  ORDER_STATUSES.SHIPPED,
  ORDER_STATUSES.OUT_FOR_DELIVERY,
  ORDER_STATUSES.DELIVERED,
];

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const result = await Order.updateMany(
      { status: { $in: PAID_STATUSES }, paymentStatus: PAYMENT_STATUSES.PENDING },
      { $set: { paymentStatus: PAYMENT_STATUSES.PAID } },
    );

    console.log(`Updated ${result.modifiedCount} orders to paymentStatus: 'paid'`);
    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error.message);
    process.exit(1);
  }
};

migrate();
