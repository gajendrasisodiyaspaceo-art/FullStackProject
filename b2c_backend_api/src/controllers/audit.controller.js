import auditService from '../services/audit.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

export const getLogs = catchAsync(async (req, res) => {
  const result = await auditService.getLogs(req.query);
  sendSuccess(res, result.logs, 200, buildPaginationMeta(result.total, result.page, result.limit));
});
