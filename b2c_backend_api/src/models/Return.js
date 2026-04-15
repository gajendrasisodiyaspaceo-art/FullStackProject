import mongoose from 'mongoose';
import { RETURN_STATUSES, RETURN_REASONS } from '../utils/constants.js';

const returnItemSchema = new mongoose.Schema({
  orderItem: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  quantity: { type: Number, required: true, min: 1 },
  reason: {
    type: String,
    enum: Object.values(RETURN_REASONS),
    required: true,
  },
  notes: { type: String, trim: true },
}, { _id: false });

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: Object.values(RETURN_STATUSES),
    required: true,
  },
  note: { type: String },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const returnSchema = new mongoose.Schema({
  returnNumber: {
    type: String,
    unique: true,
  },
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
  items: [returnItemSchema],
  status: {
    type: String,
    enum: Object.values(RETURN_STATUSES),
    default: RETURN_STATUSES.REQUESTED,
  },
  statusHistory: [statusHistorySchema],
  pickupAddress: {
    fullName: { type: String, trim: true },
    phone: { type: String },
    addressLine1: { type: String, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    country: { type: String, default: 'SA', trim: true },
    postalCode: { type: String, trim: true },
  },
  refundAmount: { type: Number, min: 0 },
  refundMethod: {
    type: String,
    enum: ['original_payment', 'wallet', 'bank_transfer'],
  },
  adminNotes: { type: String },
  customerNotes: { type: String },
  images: [{ type: String }],
}, {
  timestamps: true,
});

returnSchema.index({ user: 1, createdAt: -1 });
returnSchema.index({ order: 1 });
returnSchema.index({ status: 1 });

returnSchema.pre('save', async function () {
  if (this.isNew && !this.returnNumber) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const count = await mongoose.model('Return').countDocuments({
      createdAt: { $gte: startOfDay },
    });
    this.returnNumber = `RET-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }

  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      note: 'Return requested',
      createdAt: new Date(),
    });
  }
});

const Return = mongoose.model('Return', returnSchema);

export default Return;
