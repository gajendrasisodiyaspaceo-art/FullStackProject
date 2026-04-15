import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import notificationService from './notification.service.js';

const recalcProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const avgRating = stats[0]?.avgRating || 0;
  const reviewCount = stats[0]?.count || 0;

  await Product.findByIdAndUpdate(productId, {
    'rating.average': Math.round(avgRating * 10) / 10,
    'rating.count': reviewCount,
  });
};

const adminGetAll = async ({ page = 1, limit = 20, isApproved, productId }) => {
  const filter = {};
  if (typeof isApproved === 'boolean') filter.isApproved = isApproved;
  if (productId) filter.product = productId;

  const skip = (page - 1) * limit;
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'firstName lastName email')
      .populate('product', 'name'),
    Review.countDocuments(filter),
  ]);

  return { reviews, total, page, limit };
};

const adminApprove = async (id) => {
  const review = await Review.findById(id);
  if (!review) throw new AppError(ERROR_CODES.GEN_002);

  review.isApproved = true;
  await review.save();

  await recalcProductRating(review.product);

  notificationService.notifyReviewApproved(review.user, review).catch(() => {});

  return review;
};

const adminReject = async (id) => {
  const review = await Review.findById(id);
  if (!review) throw new AppError(ERROR_CODES.GEN_002);

  const productId = review.product;
  const userId = review.user;
  const reviewData = { _id: review._id, product: review.product };
  await review.deleteOne();

  await recalcProductRating(productId);

  notificationService.notifyReviewRejected(userId, reviewData).catch(() => {});

  return { message: 'Review deleted' };
};

export default { adminGetAll, adminApprove, adminReject };
