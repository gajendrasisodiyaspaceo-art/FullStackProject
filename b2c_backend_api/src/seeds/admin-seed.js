import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User.js';
import { ROLES } from '../utils/constants.js';

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ email: 'admin@b2c.com' });
    if (existing) {
      console.log('Super admin already exists, skipping seed');
      process.exit(0);
    }

    await User.create({
      email: 'admin@b2c.com',
      password: 'Admin@123',
      firstName: 'Super',
      lastName: 'Admin',
      role: ROLES.SUPER_ADMIN,
      isEmailVerified: true,
      isActive: true,
    });

    console.log('Super admin created successfully:');
    console.log('  Email: admin@b2c.com');
    console.log('  Password: Admin@123');
    console.log('  Role: super_admin');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
