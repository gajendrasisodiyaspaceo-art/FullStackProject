import request from 'supertest';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Category from '../../src/models/Category.js';
import Product from '../../src/models/Product.js';
import ProductVariant from '../../src/models/ProductVariant.js';
import Order from '../../src/models/Order.js';

let userCounter = 0;
let skuCounter = 0;

export const registerUser = async (overrides = {}) => {
  userCounter++;
  const userData = {
    email: `testuser${userCounter}_${Date.now()}@example.com`,
    password: 'Test@123456',
    firstName: 'Test',
    lastName: 'User',
    ...overrides,
  };

  const res = await request(app)
    .post('/api/v1/auth/register')
    .send(userData);

  return {
    user: res.body.data.user,
    accessToken: res.body.data.accessToken,
    refreshToken: res.body.data.refreshToken,
    res,
  };
};

export const createAdmin = async () => {
  const adminData = {
    email: `admin${Date.now()}@test.com`,
    password: 'Admin@123456',
    firstName: 'Admin',
    lastName: 'User',
    role: 'super_admin',
    isEmailVerified: true,
    isActive: true,
  };

  const user = await User.create(adminData);

  // Generate JWT directly to avoid rate-limited admin login endpoint
  const jti = crypto.randomUUID();
  const accessToken = jwt.sign(
    { userId: user._id.toString() },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '15m', jwtid: jti },
  );

  return {
    user: user.toJSON(),
    accessToken,
  };
};

export const createCategory = async (overrides = {}) => {
  const category = await Category.create({
    name: { en: 'Test Category', ar: 'فئة اختبار' },
    slug: { en: `test-category-${Date.now()}`, ar: `فئة-اختبار-${Date.now()}` },
    description: { en: 'Test category description', ar: 'وصف فئة الاختبار' },
    isActive: true,
    ...overrides,
  });
  return category;
};

export const createProduct = async (categoryId, overrides = {}) => {
  skuCounter++;
  let catId = categoryId;
  if (!catId) {
    const cat = await createCategory();
    catId = cat._id;
  }

  const ts = Date.now();
  const product = await Product.create({
    name: { en: `Test Product ${ts}`, ar: `منتج اختبار ${ts}` },
    slug: { en: `test-product-${ts}-${skuCounter}`, ar: `منتج-اختبار-${ts}-${skuCounter}` },
    description: { en: 'Test product description', ar: 'وصف المنتج' },
    sku: `SKU-TEST-${ts}-${skuCounter}`,
    category: catId,
    basePrice: 100,
    stockQuantity: 50,
    isActive: true,
    isDraft: false,
    isFeatured: false,
    publishedAt: new Date(),
    ...overrides,
  });
  return product;
};

export const createProductVariant = async (productId, overrides = {}) => {
  skuCounter++;
  const ts = Date.now();
  const variant = await ProductVariant.create({
    product: productId,
    sku: `VAR-${ts}-${skuCounter}`,
    attributes: new Map([['size', 'L'], ['color', 'Red']]),
    price: 120,
    stockQuantity: 30,
    isActive: true,
    ...overrides,
  });
  return variant;
};

export const createCartWithItems = async (accessToken, product) => {
  let prod = product;
  if (!prod) {
    prod = await createProduct();
  }

  const res = await request(app)
    .post('/api/v1/cart/items')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({ productId: prod._id.toString(), quantity: 1 });

  return { cart: res.body.data, product: prod, res };
};

export const addAddressAndGet = async (accessToken) => {
  const res = await request(app)
    .post('/api/v1/users/me/addresses')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({
      fullName: 'Test User',
      phone: '+966512345678',
      addressLine1: '123 Main St',
      city: 'Riyadh',
      state: 'Riyadh',
      country: 'SA',
      postalCode: '12345',
    });
  return res.body.data;
};

export const placeOrder = async (accessToken, shippingAddressId, paymentMethod = 'cash_on_delivery') => {
  const res = await request(app)
    .post('/api/v1/orders')
    .set('Authorization', `Bearer ${accessToken}`)
    .send({
      shippingAddressId,
      paymentMethod,
    });
  return { order: res.body.data, res };
};

export const createDeliveredOrder = async (accessToken, adminToken) => {
  const product = await createProduct();
  await createCartWithItems(accessToken, product);
  const address = await addAddressAndGet(accessToken);

  let addressId;
  if (Array.isArray(address)) {
    addressId = address[0]._id;
  } else if (address && address._id) {
    addressId = address._id;
  } else {
    const addrRes = await request(app)
      .get('/api/v1/users/me/addresses')
      .set('Authorization', `Bearer ${accessToken}`);
    addressId = addrRes.body.data[0]._id;
  }

  const { order } = await placeOrder(accessToken, addressId);

  // Admin updates status through the flow: pending -> confirmed -> processing -> shipped -> out_for_delivery -> delivered
  const orderId = order._id;
  const statuses = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

  for (const status of statuses) {
    await request(app)
      .put(`/api/v1/admin/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status, note: `Updated to ${status}` });
  }

  const updatedOrder = await Order.findById(orderId);
  return { order: updatedOrder, product };
};

export const validAddress = {
  fullName: 'Test User',
  phone: '+966512345678',
  addressLine1: '123 Main St',
  city: 'Riyadh',
  state: 'Riyadh',
  country: 'SA',
  postalCode: '12345',
};
