import Coupon from '../models/Coupon.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';

const validateCoupon = async (code, userId, cartSubtotal) => {
  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) throw new AppError(ERROR_CODES.COUPON_005);
  if (!coupon.isActive) throw new AppError(ERROR_CODES.COUPON_001);

  const now = new Date();
  if (now < coupon.startDate || now > coupon.endDate) {
    throw new AppError(ERROR_CODES.COUPON_002);
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError(ERROR_CODES.COUPON_003);
  }

  if (coupon.perUserLimit) {
    const userUsage = coupon.usedBy.filter((u) => u.user.toString() === userId.toString()).length;
    if (userUsage >= coupon.perUserLimit) {
      throw new AppError(ERROR_CODES.COUPON_003);
    }
  }

  if (coupon.minOrderAmount && cartSubtotal < coupon.minOrderAmount) {
    throw new AppError(ERROR_CODES.COUPON_004);
  }

  return coupon;
};

const adminGetAll = async ({ page = 1, limit = 20, search, isActive }) => {
  const filter = {};
  if (isActive !== undefined) filter.isActive = isActive;
  if (search) {
    filter.code = { $regex: search, $options: 'i' };
  }

  const skip = (page - 1) * limit;
  const [coupons, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(filter),
  ]);

  return { coupons, total, page, limit };
};

const adminGetById = async (id) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new AppError(ERROR_CODES.COUPON_005);
  return coupon;
};

const adminCreate = async (data) => {
  data.code = data.code.toUpperCase();
  return Coupon.create(data);
};

const adminUpdate = async (id, data) => {
  if (data.code) data.code = data.code.toUpperCase();
  const coupon = await Coupon.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!coupon) throw new AppError(ERROR_CODES.COUPON_005);
  return coupon;
};

const adminDelete = async (id) => {
  const coupon = await Coupon.findByIdAndDelete(id);
  if (!coupon) throw new AppError(ERROR_CODES.COUPON_005);
  return { message: 'Coupon deleted successfully' };
};

const incrementUsage = async (couponId, userId) => {
  const coupon = await Coupon.findByIdAndUpdate(couponId, {
    $inc: { usedCount: 1 },
    $push: { usedBy: { user: userId, usedAt: new Date() } },
  }, { new: true });

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    await Coupon.findByIdAndUpdate(couponId, { isActive: false });
  }
};

export default {
  validateCoupon, adminGetAll, adminGetById, adminCreate, adminUpdate, adminDelete, incrementUsage,
};
