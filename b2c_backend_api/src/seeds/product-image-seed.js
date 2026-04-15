import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';

/**
 * Generate image entries for a product based on its name and category.
 * Uses picsum.photos with seeded URLs so the same product always gets
 * the same images, and every URL is guaranteed to return a valid image.
 */
const buildImages = (product, categoryName) => {
  const slug = product.slug?.en || product.name.en.toLowerCase().replace(/\s+/g, '-');
  const nameEn = product.name.en;
  const nameAr = product.name.ar;

  const images = [
    {
      url: `https://picsum.photos/seed/${slug}-front/800/800`,
      alt: { en: `${nameEn} - front view`, ar: `${nameAr} - منظر أمامي` },
      sortOrder: 0,
      isDefault: true,
    },
    {
      url: `https://picsum.photos/seed/${slug}-side/800/800`,
      alt: { en: `${nameEn} - side view`, ar: `${nameAr} - منظر جانبي` },
      sortOrder: 1,
      isDefault: false,
    },
    {
      url: `https://picsum.photos/seed/${slug}-detail/800/800`,
      alt: { en: `${nameEn} - detail`, ar: `${nameAr} - تفاصيل` },
      sortOrder: 2,
      isDefault: false,
    },
  ];

  return images;
};

const seedProductImages = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Build a lookup map of category IDs to English names
    const categories = await Category.find({}).lean();
    const categoryMap = {};
    for (const cat of categories) {
      categoryMap[cat._id.toString()] = cat.name.en;
    }

    const products = await Product.find({});
    if (products.length === 0) {
      console.log('No products found in the database. Seed products first.');
      process.exit(0);
    }

    console.log(`Found ${products.length} products. Assigning images...\n`);

    let updated = 0;
    for (const product of products) {
      const categoryName = categoryMap[product.category?.toString()] || 'General';
      const images = buildImages(product, categoryName);

      product.images = images;
      await product.save();
      updated++;

      console.log(`  [${updated}/${products.length}] ${product.name.en} — ${images.length} images assigned`);
    }

    console.log(`\nProduct image seed complete: ${updated} products updated.`);
    process.exit(0);
  } catch (error) {
    console.error('Product image seed error:', error.message);
    process.exit(1);
  }
};

seedProductImages();
