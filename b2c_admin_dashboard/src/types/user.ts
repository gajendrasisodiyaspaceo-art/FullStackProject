import { PaginationParams } from "./common";

export interface Address {
  _id?: string;
  nickname?: string;
  fullName: string;
  phone: string;
  addressLine1?: string;
  addressLine2?: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  push: boolean;
  whatsapp: boolean;
  promotions: boolean;
  orderUpdates: boolean;
  priceAlerts: boolean;
  stockAlerts: boolean;
}

export interface User {
  _id: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: "buyer" | "admin" | "super_admin";
  authProvider: "email" | "google" | "apple" | "phone";
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  preferredLanguage: "en" | "ar";
  addresses: Address[];
  notificationPreferences: NotificationPreferences;
  twoFactorEnabled?: boolean;
  lastLoginAt?: string;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
  orderCount?: number;
}

export interface UsersQueryParams extends PaginationParams {
  search?: string;
  role?: string;
  isActive?: string;
}

export interface UpdateUserStatusPayload {
  isActive: boolean;
}

export interface UpdateUserRolePayload {
  role: "buyer" | "admin" | "super_admin";
}

export interface AdminLoginResponse {
  twoFactorRequired?: boolean;
  twoFactorToken?: string;
  user?: User;
  accessToken?: string;
  refreshToken?: string;
}
