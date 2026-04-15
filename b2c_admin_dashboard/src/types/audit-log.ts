import { PaginationParams } from "./common";

export interface AuditLog {
  _id: string;
  user: string | { _id: string; firstName?: string; lastName?: string; email?: string };
  action: string;
  resource: string;
  resourceId?: string;
  changes?: {
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
  };
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface AuditLogsQueryParams extends PaginationParams {
  userId?: string;
  action?: string;
  resource?: string;
  startDate?: string;
  endDate?: string;
}
