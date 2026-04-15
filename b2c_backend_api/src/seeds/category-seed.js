import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import Category from '../models/Category.js';

const categories = [
  {
    name: { en: 'Electronics', ar: 'إلكترونيات' },
    slug: { en: 'electronics', ar: 'إلكترونيات' },
    description: { en: 'Electronic devices and accessories', ar: 'الأجهزة الإلكترونية والإكسسوارات' },
    level: 0,
    sortOrder: 1,
    isActive: true,
    children: [
      { name: { en: 'Smartphones', ar: 'هواتف ذكية' }, slug: { en: 'smartphones', ar: 'هواتف-ذكية' }, sortOrder: 1 },
      { name: { en: 'Laptops', ar: 'أجهزة لابتوب' }, slug: { en: 'laptops', ar: 'أجهزة-لابتوب' }, sortOrder: 2 },
      { name: { en: 'Tablets', ar: 'أجهزة لوحية' }, slug: { en: 'tablets', ar: 'أجهزة-لوحية' }, sortOrder: 3 },
      { name: { en: 'Accessories', ar: 'إكسسوارات' }, slug: { en: 'electronics-accessories', ar: 'إكسسوارات-إلكترونية' }, sortOrder: 4 },
    ],
  },
  {
    name: { en: 'Fashion', ar: 'أزياء' },
    slug: { en: 'fashion', ar: 'أزياء' },
    description: { en: 'Clothing, shoes and accessories', ar: 'ملابس وأحذية وإكسسوارات' },
    level: 0,
    sortOrder: 2,
    isActive: true,
    children: [
      { name: { en: 'Men', ar: 'رجال' }, slug: { en: 'men-fashion', ar: 'أزياء-رجال' }, sortOrder: 1 },
      { name: { en: 'Women', ar: 'نساء' }, slug: { en: 'women-fashion', ar: 'أزياء-نساء' }, sortOrder: 2 },
      { name: { en: 'Kids', ar: 'أطفال' }, slug: { en: 'kids-fashion', ar: 'أزياء-أطفال' }, sortOrder: 3 },
    ],
  },
  {
    name: { en: 'Home & Kitchen', ar: 'المنزل والمطبخ' },
    slug: { en: 'home-kitchen', ar: 'المنزل-والمطبخ' },
    description: { en: 'Home appliances and kitchen essentials', ar: 'الأجهزة المنزلية ومستلزمات المطبخ' },
    level: 0,
    sortOrder: 3,
    isActive: true,
    children: [
      { name: { en: 'Furniture', ar: 'أثاث' }, slug: { en: 'furniture', ar: 'أثاث' }, sortOrder: 1 },
      { name: { en: 'Kitchen Appliances', ar: 'أجهزة المطبخ' }, slug: { en: 'kitchen-appliances', ar: 'أجهزة-المطبخ' }, sortOrder: 2 },
    ],
  },
  {
    name: { en: 'Beauty & Health', ar: 'الجمال والصحة' },
    slug: { en: 'beauty-health', ar: 'الجمال-والصحة' },
    description: { en: 'Beauty products and health essentials', ar: 'منتجات التجميل والصحة' },
    level: 0,
    sortOrder: 4,
    isActive: true,
    children: [
      { name: { en: 'Skincare', ar: 'العناية بالبشرة' }, slug: { en: 'skincare', ar: 'العناية-بالبشرة' }, sortOrder: 1 },
      { name: { en: 'Perfumes', ar: 'عطور' }, slug: { en: 'perfumes', ar: 'عطور' }, sortOrder: 2 },
    ],
  },
];

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existing = await Category.countDocuments();
    if (existing > 0) {
      console.log(`${existing} categories already exist, skipping seed`);
      process.exit(0);
    }

    for (const cat of categories) {
      const { children, ...parentData } = cat;
      const parent = await Category.create(parentData);
      console.log(`  Created: ${parent.name.en}`);

      if (children) {
        for (const child of children) {
          await Category.create({
            ...child,
            description: { en: '', ar: '' },
            parent: parent._id,
            level: 1,
            isActive: true,
          });
          console.log(`    Created: ${child.name.en}`);
        }
      }
    }

    const total = await Category.countDocuments();
    console.log(`\nCategory seed complete: ${total} categories created`);

    process.exit(0);
  } catch (error) {
    console.error('Category seed error:', error.message);
    process.exit(1);
  }
};

seedCategories();
