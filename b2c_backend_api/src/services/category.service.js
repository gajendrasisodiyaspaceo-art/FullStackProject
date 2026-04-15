import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';

const getAll = async ({ includeInactive = false } = {}) => {
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ sortOrder: 1 }).lean();

  // Compute real product counts per category and subcategory
  const [categoryCounts, subcategoryCounts] = await Promise.all([
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Product.aggregate([
      { $match: { subcategory: { $ne: null } } },
      { $group: { _id: '$subcategory', count: { $sum: 1 } } },
    ]),
  ]);
  const countMap = Object.fromEntries(categoryCounts.map((c) => [c._id.toString(), c.count]));
  const subCountMap = Object.fromEntries(subcategoryCounts.map((c) => [c._id.toString(), c.count]));

  for (const cat of categories) {
    const id = cat._id.toString();
    cat.productCount = (countMap[id] || 0) + (subCountMap[id] || 0);
  }

  return categories;
};

const getTree = async () => {
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean();

  // Count only active, non-draft products per category and subcategory
  const activeFilter = { isActive: true, isDraft: false };
  const [categoryCounts, subcategoryCounts] = await Promise.all([
    Product.aggregate([{ $match: activeFilter }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
    Product.aggregate([
      { $match: { ...activeFilter, subcategory: { $ne: null } } },
      { $group: { _id: '$subcategory', count: { $sum: 1 } } },
    ]),
  ]);
  const countMap = Object.fromEntries(categoryCounts.map((c) => [c._id.toString(), c.count]));
  const subCountMap = Object.fromEntries(subcategoryCounts.map((c) => [c._id.toString(), c.count]));

  const map = {};
  const roots = [];

  categories.forEach((cat) => {
    const id = cat._id.toString();
    map[id] = { ...cat, productCount: (countMap[id] || 0) + (subCountMap[id] || 0), children: [] };
  });

  categories.forEach((cat) => {
    if (cat.parent) {
      const parentId = cat.parent.toString();
      if (map[parentId]) {
        map[parentId].children.push(map[cat._id.toString()]);
      }
    } else {
      roots.push(map[cat._id.toString()]);
    }
  });

  // Propagate child product counts up to parent
  roots.forEach((root) => {
    root.children.forEach((child) => {
      root.productCount += child.productCount;
    });
  });

  return roots;
};

const getBySlug = async (slug) => {
  const category = await Category.findOne({
    $or: [{ 'slug.en': slug }, { 'slug.ar': slug }],
    isActive: true,
  });
  if (!category) throw new AppError(ERROR_CODES.GEN_002);
  return category;
};

const getProductsByCategory = async (categoryId, { page = 1, limit = 20, sort }) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new AppError(ERROR_CODES.GEN_002);

  // Include subcategories
  const subcategoryIds = await Category.find({ parent: categoryId }).distinct('_id');
  const categoryIds = [categoryId, ...subcategoryIds];

  const filter = {
    $or: [{ category: { $in: categoryIds } }, { subcategory: { $in: categoryIds } }],
    isActive: true,
    isDraft: false,
  };

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { basePrice: 1 };
  else if (sort === 'price_desc') sortOption = { basePrice: -1 };
  else if (sort === 'rating') sortOption = { averageRating: -1 };
  else if (sort === 'popular') sortOption = { totalSold: -1 };

  const skip = (page - 1) * limit;
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limit).populate('category', 'name slug'),
    Product.countDocuments(filter),
  ]);

  return { products, total, page, limit };
};

const create = async (data) => {
  if (data.parent) {
    const parent = await Category.findById(data.parent);
    if (!parent) throw new AppError(ERROR_CODES.GEN_002);
    data.level = parent.level + 1;
    if (data.level > 2) {
      throw new AppError({ code: 'CAT_001', message: 'Maximum category depth is 3 levels', statusCode: 400 });
    }
  }
  return Category.create(data);
};

const update = async (id, data) => {
  const category = await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!category) throw new AppError(ERROR_CODES.GEN_002);
  return category;
};

const remove = async (id) => {
  const childCount = await Category.countDocuments({ parent: id });
  if (childCount > 0) {
    throw new AppError({ code: 'CAT_002', message: 'Cannot delete category with subcategories', statusCode: 400 });
  }

  const productCount = await Product.countDocuments({ $or: [{ category: id }, { subcategory: id }] });
  if (productCount > 0) {
    throw new AppError({ code: 'CAT_003', message: 'Cannot delete category with products', statusCode: 400 });
  }

  const category = await Category.findByIdAndDelete(id);
  if (!category) throw new AppError(ERROR_CODES.GEN_002);
  return { message: 'Category deleted successfully' };
};

const reorder = async (categories) => {
  const bulkOps = categories.map(({ id, sortOrder }) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { sortOrder } },
    },
  }));
  await Category.bulkWrite(bulkOps);
  return { message: 'Categories reordered successfully' };
};

export default { getAll, getTree, getBySlug, getProductsByCategory, create, update, remove, reorder };
