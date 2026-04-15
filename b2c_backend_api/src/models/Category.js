import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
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
  image: { type: String },
  icon: { type: String },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null,
  },
  level: { type: Number, default: 0, min: 0, max: 2 },
  sortOrder: { type: Number, default: 0 },
  seo: {
    metaTitle: { en: { type: String }, ar: { type: String } },
    metaDescription: { en: { type: String }, ar: { type: String } },
  },
  facets: [{ type: String }],
  isActive: { type: Boolean, default: true },
  productCount: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

categorySchema.virtual('children', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent',
});

categorySchema.index({ parent: 1 });
categorySchema.index({ sortOrder: 1 });

const Category = mongoose.model('Category', categorySchema);

export default Category;
