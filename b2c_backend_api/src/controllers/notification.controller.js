import Notification from '../models/Notification.js';
import { catchAsync, sendSuccess, AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import { buildPaginationMeta } from '../utils/pagination.js';

export const getNotifications = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  const [notifications, total] = await Promise.all([
    Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Notification.countDocuments({ user: req.user._id }),
  ]);

  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });

  sendSuccess(res, {
    notifications,
    unreadCount,
  }, 200, buildPaginationMeta(total, Number(page), Number(limit)));
});

export const markAsRead = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true },
  );

  if (!notification) {
    throw new AppError(ERROR_CODES.GEN_002);
  }

  sendSuccess(res, notification);
});

export const markAllAsRead = catchAsync(async (req, res) => {
  await Notification.updateMany(
    { user: req.user._id, isRead: false },
    { isRead: true },
  );

  sendSuccess(res, { message: 'All notifications marked as read' });
});

export const deleteNotification = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!notification) {
    throw new AppError(ERROR_CODES.GEN_002);
  }

  sendSuccess(res, { message: 'Notification deleted' });
});
