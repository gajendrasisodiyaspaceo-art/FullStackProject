import apiClient from "@/lib/api-client";
import { ApiResponse, AuditLog, AuditLogsQueryParams } from "@/types";

export const auditLogsService = {
  getAuditLogs: (params: AuditLogsQueryParams) =>
    apiClient.get<ApiResponse<AuditLog[]>>("/admin/audit-logs", { params }),
};
