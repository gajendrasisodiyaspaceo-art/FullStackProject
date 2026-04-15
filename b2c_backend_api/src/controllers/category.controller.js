import categoryService from '../services/category.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

export const getCategories = catchAsync(async (req, res) => {
  const tree = await categoryService.getTree();
  sendSuccess(res, tree);
});

export const getCategoryBySlug = catchAsync(async (req, res) => {
  const category = await categoryService.getBySlug(req.params.slug);
  sendSuccess(res, category);
});

export const getCategoryProducts = catchAsync(async (req, res) => {
  const { page, limit, sort } = req.query;
  const result = await categoryService.getProductsByCategory(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20, sort });
  sendSuccess(res, result.products, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

// Admin
export const getAllCategories = catchAsync(async (req, res) => {
  const categories = await categoryService.getAll({ includeInactive: true });
  sendSuccess(res, categories);
});

export const createCategory = catchAsync(async (req, res) => {
  const category = await categoryService.create(req.body);
  sendSuccess(res, category, 201);
});

export const updateCategory = catchAsync(async (req, res) => {
  const category = await categoryService.update(req.params.id, req.body);
  sendSuccess(res, category);
});

export const deleteCategory = catchAsync(async (req, res) => {
  const result = await categoryService.remove(req.params.id);
  sendSuccess(res, result);
});

export const reorderCategories = catchAsync(async (req, res) => {
  const result = await categoryService.reorder(req.body.categories);
  sendSuccess(res, result);
});
