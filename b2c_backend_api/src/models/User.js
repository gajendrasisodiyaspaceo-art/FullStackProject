import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES, AUTH_PROVIDERS, LANGUAGES, MAX_LOGIN_ATTEMPTS, LOCK_DURATION_MINUTES } from '../utils/constants.js';

const addressSchema = new mongoose.Schema({
  nickname: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  addressLine1: { type: String, trim: true },
  addressLine2: { type: String, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, trim: true },
  country: { type: String, default: 'SA', trim: true },
  postalCode: { type: String, trim: true },
  latitude: { type: Number },
  longitude: { type: Number },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

const savedCardSchema = new mongoose.Schema({
  last4: { type: String, required: true },
  brand: { type: String, required: true },
  tokenId: { type: String, required: true },
  expiryMonth: { type: Number },
  expiryYear: { type: Number },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  password: {
    type: String,
    minlength: 8,
    select: false,
  },
  firstName: { type: String, trim: true },
  lastName: { type: String, trim: true },
  avatar: { type: String },
  role: {
    type: String,
    enum: Object.values(ROLES),
    default: ROLES.BUYER,
  },
  authProvider: {
    type: String,
    enum: Object.values(AUTH_PROVIDERS),
    default: AUTH_PROVIDERS.EMAIL,
  },
  socialId: { type: String },
  isEmailVerified: { type: Boolean, default: false },
  isPhoneVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  preferredLanguage: {
    type: String,
    enum: Object.values(LANGUAGES),
    default: LANGUAGES.EN,
  },
  fcmTokens: [{ type: String }],
  addresses: [addressSchema],
  savedCards: [savedCardSchema],
  notificationPreferences: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    whatsapp: { type: Boolean, default: false },
    promotions: { type: Boolean, default: true },
    orderUpdates: { type: Boolean, default: true },
    priceAlerts: { type: Boolean, default: false },
    stockAlerts: { type: Boolean, default: false },
  },
  otp: {
    code: { type: String },
    type: { type: String },
    expiresAt: { type: Date },
    attempts: { type: Number, default: 0 },
  },
  twoFactor: {
    enabled: { type: Boolean, default: false },
    secret: { type: String, select: false },
    recoveryCodes: { type: [String], select: false },
    enabledAt: { type: Date },
  },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
  refreshTokens: [{ type: String }],
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  lastLoginAt: { type: Date },
  deletedAt: { type: Date },
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.password;
      delete ret.otp;
      delete ret.passwordResetToken;
      delete ret.passwordResetExpires;
      delete ret.refreshTokens;
      delete ret.loginAttempts;
      delete ret.lockUntil;
      delete ret.__v;
      delete ret.twoFactor;
      return ret;
    },
  },
});

userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.isLocked = function () {
  return this.lockUntil && this.lockUntil > Date.now();
};

userSchema.methods.incrementLoginAttempts = async function () {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }
  const updates = { $inc: { loginAttempts: 1 } };
  if (this.loginAttempts + 1 >= MAX_LOGIN_ATTEMPTS) {
    updates.$set = { lockUntil: Date.now() + LOCK_DURATION_MINUTES * 60 * 1000 };
  }
  return this.updateOne(updates);
};

userSchema.methods.resetLoginAttempts = function () {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 },
  });
};

const User = mongoose.model('User', userSchema);

export default User;
