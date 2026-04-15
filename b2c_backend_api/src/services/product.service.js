import Product from '../models/Product.js';
import ProductVariant from '../models/ProductVariant.js';
import Review from '../models/Review.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';

const getProducts = async ({ page = 1, limit = 20, category, subcategory, minPrice, maxPrice, brand, sort, search, tags, isFeatured }) => {
  const filter = { isActive: true, isDraft: false };

  if (category) filter.category = category;
  if (subcategory) filter.subcategory = subcategory;
  if (brand) filter.brand = brand;
  if (isFeatured !== undefined) filter.isFeatured = isFeatured;

  if (minPrice || maxPrice) {
    filter.basePrice = {};
    if (minPrice) filter.basePrice.$gte = minPrice;
    if (maxPrice) filter.basePrice.$lte = maxPrice;
  }

  if (tags) {
    filter.tags = { $in: tags.split(',').map((t) => t.trim()) };
  }

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [
      { 'name.en': regex },
      { 'name.ar': regex },
      { 'description.en': regex },
      { 'description.ar': regex },
      { tags: regex },
      { brand: regex },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { basePrice: 1 };
  else if (sort === 'price_desc') sortOption = { basePrice: -1 };
  else if (sort === 'newest') sortOption = { createdAt: -1 };
  else if (sort === 'rating') sortOption = { averageRating: -1 };
  else if (sort === 'popular') sortOption = { totalSold: -1 };

  const skip = (page - 1) * limit;
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limit).populate('category', 'name slug'),
    Product.countDocuments(filter),
  ]);

  return { products, total, page, limit };
};

const getBySlug = async (slug) => {
  const product = await Product.findOne({
    $or: [{ 'slug.en': slug }, { 'slug.ar': slug }],
    isActive: true,
    isDraft: false,
  })
    .populate('category', 'name slug')
    .populate('subcategory', 'name slug')
    .populate('variants')
    .populate('relatedProducts', 'name slug images basePrice salePrice averageRating')
    .populate('crossSellProducts', 'name slug images basePrice salePrice averageRating');

  if (!product) throw new AppError(ERROR_CODES.GEN_002);

  // Increment view count
  product.viewCount += 1;
  await product.save();

  return product;
};

const getById = async (id) => {
  const product = await Product.findById(id)
    .populate('category', 'name slug')
    .populate('subcategory', 'name slug')
    .populate('variants')
    .populate('relatedProducts', 'name slug images basePrice salePrice averageRating')
    .populate('crossSellProducts', 'name slug images basePrice salePrice averageRating');

  if (!product) throw new AppError(ERROR_CODES.GEN_002);

  // Increment view count
  product.viewCount += 1;
  await product.save();

  return product;
};

const getVariants = async (productId) => {
  const variants = await ProductVariant.find({ product: productId, isActive: true });
  return variants;
};

const getReviews = async (productId, { page = 1, limit = 10 }) => {
  const skip = (page - 1) * limit;
  const filter = { product: productId, isApproved: true };

  const [reviews, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'firstName lastName avatar'),
    Review.countDocuments(filter),
  ]);

  return { reviews, total, page, limit };
};

const submitReview = async (productId, userId, data) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError(ERROR_CODES.GEN_002);

  const existing = await Review.findOne({ product: productId, user: userId });
  if (existing) {
    throw new AppError({ code: 'REV_001', message: 'You have already reviewed this product', statusCode: 409 });
  }

  const review = await Review.create({
    product: productId,
    user: userId,
    ...data,
  });

  // Recalculate average rating
  const stats = await Review.aggregate([
    { $match: { product: product._id, isApproved: true } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    product.averageRating = Math.round(stats[0].avg * 10) / 10;
    product.totalReviews = stats[0].count;
    await product.save();
  }

  return review;
};

const getFeatured = async (limit = 10) => {
  return Product.find({ isFeatured: true, isActive: true, isDraft: false })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('category', 'name slug');
};

const getDeals = async (limit = 10) => {
  return Product.find({
    salePrice: { $exists: true, $ne: null, $gt: 0 },
    isActive: true,
    isDraft: false,
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('category', 'name slug');
};

const searchSuggest = async (query, limit = 10) => {
  if (!query || query.length < 2) return [];
  const regex = new RegExp(query, 'i');
  return Product.find({
    $or: [{ 'name.en': regex }, { 'name.ar': regex }],
    isActive: true,
    isDraft: false,
  })
    .select('name slug images basePrice salePrice')
    .limit(limit);
};

// Admin methods
const adminGetAll = async ({ page = 1, limit = 20, search, category, isActive, isDraft, sort }) => {
  const filter = {};
  if (category) filter.category = category;
  if (isActive !== undefined) filter.isActive = isActive;
  if (isDraft !== undefined) filter.isDraft = isDraft;
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ 'name.en': regex }, { 'name.ar': regex }, { sku: regex }];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { basePrice: 1 };
  else if (sort === 'price_desc') sortOption = { basePrice: -1 };
  else if (sort === 'newest') sortOption = { createdAt: -1 };
  else if (sort === 'rating') sortOption = { averageRating: -1 };
  else if (sort === 'popular') sortOption = { totalSold: -1 };

  const skip = (page - 1) * limit;
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limit).populate('category', 'name'),
    Product.countDocuments(filter),
  ]);

  return { products, total, page, limit };
};

const adminGetById = async (id) => {
  const product = await Product.findById(id)
    .populate('category', 'name slug')
    .populate('subcategory', 'name slug')
    .populate('variants');
  if (!product) throw new AppError(ERROR_CODES.GEN_002);
  return product;
};

const create = async (data) => {
  return Product.create(data);
};

const update = async (id, data) => {
  const product = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!product) throw new AppError(ERROR_CODES.GEN_002);
  return product;
};

const remove = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new AppError(ERROR_CODES.GEN_002);
  await ProductVariant.deleteMany({ product: id });
  return { message: 'Product deleted successfully' };
};

const publish = async (id, isPublished) => {
  const update = { isDraft: !isPublished };
  if (isPublished) update.publishedAt = new Date();
  const product = await Product.findByIdAndUpdate(id, update, { new: true });
  if (!product) throw new AppError(ERROR_CODES.GEN_002);
  return product;
};

const addVariant = async (productId, data) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError(ERROR_CODES.GEN_002);

  const variant = await ProductVariant.create({ ...data, product: productId });
  product.variants.push(variant._id);
  product.hasVariants = true;
  await product.save();

  return variant;
};

const updateVariant = async (productId, variantId, data) => {
  const variant = await ProductVariant.findOneAndUpdate(
    { _id: variantId, product: productId },
    data,
    { new: true, runValidators: true },
  );
  if (!variant) throw new AppError(ERROR_CODES.GEN_002);
  return variant;
};

const deleteVariant = async (productId, variantId) => {
  const variant = await ProductVariant.findOneAndDelete({ _id: variantId, product: productId });
  if (!variant) throw new AppError(ERROR_CODES.GEN_002);

  const product = await Product.findById(productId);
  product.variants.pull(variantId);
  if (product.variants.length === 0) product.hasVariants = false;
  await product.save();

  return { message: 'Variant deleted successfully' };
};

const addImages = async (productId, images) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError(ERROR_CODES.GEN_002);

  product.images.push(...images);
  await product.save();
  return product.images;
};

const deleteImage = async (productId, imageId) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError(ERROR_CODES.GEN_002);

  product.images.pull(imageId);
  await product.save();
  return { message: 'Image deleted successfully' };
};

export default {
  getProducts, getBySlug, getById, getVariants, getReviews, submitReview,
  getFeatured, getDeals, searchSuggest,
  adminGetAll, adminGetById, create, update, remove, publish,
  addVariant, updateVariant, deleteVariant, addImages, deleteImage,
};
