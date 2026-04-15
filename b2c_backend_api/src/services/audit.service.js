import AuditLog from '../models/AuditLog.js';

const getLogs = async ({ page = 1, limit = 20, userId, action, resource, startDate, endDate }) => {
  const filter = {};
  if (userId) filter.user = userId;
  if (action) filter.action = action;
  if (resource) filter.resource = resource;
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'firstName lastName email'),
    AuditLog.countDocuments(filter),
  ]);

  return { logs, total, page, limit };
};

export default { getLogs };
