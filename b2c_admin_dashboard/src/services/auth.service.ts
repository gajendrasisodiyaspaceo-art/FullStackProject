import apiClient from "@/lib/api-client";

export const authService = {
  adminLogin: (email: string, password: string) =>
    apiClient.post("/auth/admin/login", { email, password }),

  adminVerify2FA: (twoFactorToken: string, code: string) =>
    apiClient.post("/auth/admin/verify-2fa", { twoFactorToken, code }),

  refreshToken: (refreshToken: string) =>
    apiClient.post("/auth/refresh-token", { refreshToken }),

  logout: (refreshToken: string) =>
    apiClient.post("/auth/logout", { refreshToken }),

  get2FAStatus: () => apiClient.get("/admin/2fa/status"),

  setup2FA: () => apiClient.post("/admin/2fa/setup"),

  enable2FA: (code: string) => apiClient.post("/admin/2fa/enable", { code }),

  disable2FA: () => apiClient.post("/admin/2fa/disable"),

  regenerateRecoveryCodes: () => apiClient.post("/admin/2fa/recovery-codes"),
};
