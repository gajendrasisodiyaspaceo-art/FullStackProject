import AuditLog from '../models/AuditLog.js';
import logger from '../utils/logger.js';

export const auditLog = (action, resource) => {
  return async (req, res, next) => {
    // Store original json method to intercept response
    const originalJson = res.json.bind(res);

    res.json = function (body) {
      // Only log successful operations
      if (body?.success && req.user) {
        AuditLog.create({
          user: req.user._id,
          action,
          resource,
          resourceId: req.params.id || body?.data?._id,
          changes: {
            before: null,
            after: req.body,
          },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        }).catch((err) => logger.error('Audit log error:', err));
      }

      return originalJson(body);
    };

    next();
  };
};
