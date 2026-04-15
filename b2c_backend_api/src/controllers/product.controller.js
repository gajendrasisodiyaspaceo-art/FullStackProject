import productService from '../services/product.service.js';
import fileUploadService from '../services/file-upload.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

// Buyer endpoints
export const getProducts = catchAsync(async (req, res) => {
  const result = await productService.getProducts(req.query);
  sendSuccess(res, result.products, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const getProductBySlug = catchAsync(async (req, res) => {
  const product = await productService.getBySlug(req.params.slug);
  sendSuccess(res, product);
});

export const getProductById = catchAsync(async (req, res) => {
  const product = await productService.getById(req.params.id);
  sendSuccess(res, product);
});

export const getProductVariants = catchAsync(async (req, res) => {
  const variants = await productService.getVariants(req.params.id);
  sendSuccess(res, variants);
});

export const getProductReviews = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await productService.getReviews(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 10 });
  sendSuccess(res, result.reviews, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const submitReview = catchAsync(async (req, res) => {
  const review = await productService.submitReview(req.params.id, req.user._id, req.body);
  sendSuccess(res, review, 201);
});

export const getFeaturedProducts = catchAsync(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const products = await productService.getFeatured(limit);
  sendSuccess(res, products);
});

export const getDeals = catchAsync(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const products = await productService.getDeals(limit);
  sendSuccess(res, products);
});

export const searchSuggest = catchAsync(async (req, res) => {
  const suggestions = await productService.searchSuggest(req.query.q, Number(req.query.limit) || 10);
  sendSuccess(res, suggestions);
});

// Admin endpoints
export const adminGetProducts = catchAsync(async (req, res) => {
  const result = await productService.adminGetAll(req.query);
  sendSuccess(res, result.products, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const adminGetProduct = catchAsync(async (req, res) => {
  const product = await productService.adminGetById(req.params.id);
  sendSuccess(res, product);
});

export const createProduct = catchAsync(async (req, res) => {
  const product = await productService.create(req.body);
  sendSuccess(res, product, 201);
});

export const updateProduct = catchAsync(async (req, res) => {
  const product = await productService.update(req.params.id, req.body);
  sendSuccess(res, product);
});

export const deleteProduct = catchAsync(async (req, res) => {
  const result = await productService.remove(req.params.id);
  sendSuccess(res, result);
});

export const publishProduct = catchAsync(async (req, res) => {
  const publish = req.body?.publish;
  const product = await productService.publish(req.params.id, publish !== false);
  sendSuccess(res, product);
});

export const addVariant = catchAsync(async (req, res) => {
  const variant = await productService.addVariant(req.params.id, req.body);
  sendSuccess(res, variant, 201);
});

export const updateVariant = catchAsync(async (req, res) => {
  const variant = await productService.updateVariant(req.params.id, req.params.variantId, req.body);
  sendSuccess(res, variant);
});

export const deleteVariant = catchAsync(async (req, res) => {
  const result = await productService.deleteVariant(req.params.id, req.params.variantId);
  sendSuccess(res, result);
});

export const uploadImages = catchAsync(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return sendSuccess(res, { message: 'No files uploaded' }, 400);
  }

  const uploadPromises = req.files.map((file) => fileUploadService.uploadImage(file.buffer, 'products'));
  const uploaded = await Promise.all(uploadPromises);

  const images = uploaded.map((img, i) => ({
    url: img.url,
    alt: { en: '', ar: '' },
    sortOrder: i,
    isDefault: i === 0,
  }));

  const result = await productService.addImages(req.params.id, images);
  sendSuccess(res, result, 201);
});

export const deleteImage = catchAsync(async (req, res) => {
  const result = await productService.deleteImage(req.params.id, req.params.imageId);
  sendSuccess(res, result);
});
