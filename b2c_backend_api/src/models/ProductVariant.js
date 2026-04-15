import mongoose from 'mongoose';

const variantImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  alt: { en: { type: String }, ar: { type: String } },
  sortOrder: { type: Number, default: 0 },
}, { _id: true });

const productVariantSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  sku: { type: String, required: true, unique: true, trim: true },
  attributes: {
    type: Map,
    of: String,
  },
  price: { type: Number, required: true, min: 0 },
  salePrice: { type: Number, min: 0 },
  stockQuantity: { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  images: [variantImageSchema],
  weight: { type: Number },
  dimensions: {
    length: { type: Number },
    width: { type: Number },
    height: { type: Number },
  },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
});

productVariantSchema.index({ product: 1 });

const ProductVariant = mongoose.model('ProductVariant', productVariantSchema);

export default ProductVariant;
