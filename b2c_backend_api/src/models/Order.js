import mongoose from 'mongoose';
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from '../utils/constants.js';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  variant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductVariant',
  },
  productName: {
    en: { type: String, required: true },
    ar: { type: String, required: true },
  },
  variantAttributes: { type: mongoose.Schema.Types.Mixed },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  productImage: { type: String },
}, { _id: true });

const addressSubSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  addressLine1: { type: String, trim: true },
  addressLine2: { type: String, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, trim: true },
  country: { type: String, default: 'SA', trim: true },
  postalCode: { type: String, trim: true },
}, { _id: false });

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: Object.values(ORDER_STATUSES),
    required: true,
  },
  note: { type: String },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [orderItemSchema],
  shippingAddress: addressSubSchema,
  billingAddress: addressSubSchema,
  status: {
    type: String,
    enum: Object.values(ORDER_STATUSES),
    default: ORDER_STATUSES.PENDING,
  },
  statusHistory: [statusHistorySchema],
  paymentMethod: {
    type: String,
    enum: Object.values(PAYMENT_METHODS),
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: Object.values(PAYMENT_STATUSES),
    default: PAYMENT_STATUSES.PENDING,
  },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  transactionId: { type: String },
  subtotal: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  couponCode: { type: String },
  tax: { type: Number, default: 0, min: 0 },
  shippingFee: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'SAR' },
  trackingNumber: { type: String },
  courierName: { type: String },
  courierTrackingUrl: { type: String },
  estimatedDelivery: { type: Date },
  deliveredAt: { type: Date },
  notes: { type: String },
  isGuestOrder: { type: Boolean, default: false },
  guestEmail: { type: String },
  invoiceUrl: { type: String },
}, {
  timestamps: true,
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });

orderSchema.pre('save', async function () {
  if (this.isNew && !this.orderNumber) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const count = await mongoose.model('Order').countDocuments({
      createdAt: { $gte: startOfDay },
    });
    this.orderNumber = `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }

  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      note: 'Order placed',
      createdAt: new Date(),
    });
  }
});

const Order = mongoose.model('Order', orderSchema);

export default Order;
