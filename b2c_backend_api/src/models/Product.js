import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  alt: { en: { type: String }, ar: { type: String } },
  sortOrder: { type: Number, default: 0 },
  isDefault: { type: Boolean, default: false },
}, { _id: true });

const bilingualAttrSchema = new mongoose.Schema({
  name: { en: { type: String }, ar: { type: String } },
  value: { en: { type: String }, ar: { type: String } },
}, { _id: false });

const productFaqSchema = new mongoose.Schema({
  question: { en: { type: String }, ar: { type: String } },
  answer: { en: { type: String }, ar: { type: String } },
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  slug: {
    en: { type: String, required: true, unique: true, lowercase: true },
    ar: { type: String, required: true, unique: true },
  },
  description: {
    en: { type: String, trim: true },
    ar: { type: String, trim: true },
  },
  shortDescription: {
    en: { type: String, trim: true },
    ar: { type: String, trim: true },
  },
  sku: { type: String, required: true, unique: true, trim: true },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  subcategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
  },
  brand: { type: String, trim: true },
  images: [productImageSchema],
  basePrice: { type: Number, required: true, min: 0 },
  salePrice: { type: Number, min: 0 },
  currency: { type: String, default: 'SAR' },
  taxRate: { type: Number, default: 15, min: 0 },
  hasVariants: { type: Boolean, default: false },
  variants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductVariant',
  }],
  attributes: [bilingualAttrSchema],
  specifications: [bilingualAttrSchema],
  warranty: { en: { type: String }, ar: { type: String } },
  returnPolicy: { en: { type: String }, ar: { type: String } },
  deliveryEstimate: {
    min: { type: Number },
    max: { type: Number },
    unit: { type: String, default: 'days' },
  },
  faqs: [productFaqSchema],
  seo: {
    metaTitle: { en: { type: String }, ar: { type: String } },
    metaDescription: { en: { type: String }, ar: { type: String } },
    keywords: [{ type: String }],
  },
  tags: [{ type: String }],
  relatedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  }],
  crossSellProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  }],
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  totalSold: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  stockQuantity: { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  safetyStock: { type: Number, default: 5 },
  allowBackorder: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isDraft: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  publishedAt: { type: Date },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

productSchema.index({ category: 1 });
productSchema.index({ subcategory: 1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ isActive: 1, isDraft: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ totalSold: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ tags: 1 });
productSchema.index({ 'name.en': 'text', 'name.ar': 'text', 'description.en': 'text', 'description.ar': 'text', tags: 'text' });

const Product = mongoose.model('Product', productSchema);

export default Product;
