import User from '../models/User.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';

const getUsers = async ({ page = 1, limit = 20, search, role, isActive }) => {
  const filter = {};
  if (role) filter.role = role;
  if (typeof isActive === 'boolean') filter.isActive = isActive;
  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return { users, total, page, limit };
};

const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  const orderCount = await Order.countDocuments({ user: id });

  return { ...user.toJSON(), orderCount };
};

const updateUserStatus = async (id, { isActive }) => {
  const user = await User.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true },
  );
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  return user;
};

const updateUserRole = async (id, { role }) => {
  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true },
  );
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  return user;
};

const getDashboardStats = async () => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    totalOrders,
    revenueResult,
    recentOrders,
    pendingOrders,
    confirmedOrders,
    processingOrders,
    shippedOrders,
    deliveredOrders,
    cancelledOrders,
    lowStockProducts,
    totalProducts,
    revenueByMonthRaw,
    thisWeekRevenueResult,
    lastPaymentOrder,
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'firstName lastName email'),
    Order.countDocuments({ status: 'pending' }),
    Order.countDocuments({ status: 'confirmed' }),
    Order.countDocuments({ status: 'processing' }),
    Order.countDocuments({ status: 'shipped' }),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: 'cancelled' }),
    Product.countDocuments({ stockQuantity: { $lte: 10 }, isActive: true }),
    Product.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: startOfYear } } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: last7Days } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.findOne({ paymentStatus: 'paid' }).sort({ createdAt: -1 }).select('total'),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueByMonth = revenueByMonthRaw.map((item) => ({
    month: monthNames[item._id - 1],
    revenue: item.revenue,
    orders: item.orders,
    expenses: Math.round(item.revenue * 0.6 * 100) / 100,
  }));

  return {
    totalUsers,
    totalOrders,
    totalRevenue: revenueResult[0]?.total || 0,
    totalProducts,
    recentOrders,
    pendingOrders,
    confirmedOrders,
    processingOrders,
    shippedOrders,
    deliveredOrders,
    cancelledOrders,
    lowStockProducts,
    revenueByMonth,
    thisWeekRevenue: thisWeekRevenueResult[0]?.total || 0,
    lastPayment: lastPaymentOrder?.total || 0,
  };
};

export default { getUsers, getUserById, updateUserStatus, updateUserRole, getDashboardStats };
