import mongoose from 'mongoose';
import { PAYMENT_METHODS } from '../utils/constants.js';

const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  method: {
    type: String,
    enum: Object.values(PAYMENT_METHODS),
    required: true,
  },
  provider: {
    type: String,
    enum: ['moyasar', 'tabby', 'tamara', 'cod'],
    required: true,
  },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'SAR' },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending',
  },
  providerPaymentId: { type: String },
  providerResponse: { type: mongoose.Schema.Types.Mixed },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, {
  timestamps: true,
});

paymentSchema.index({ order: 1 });
paymentSchema.index({ providerPaymentId: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
