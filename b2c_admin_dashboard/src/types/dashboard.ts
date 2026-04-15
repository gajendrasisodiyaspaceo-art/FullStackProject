export interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  lowStockProducts: number;
  thisWeekRevenue: number;
  lastPayment: number;
  recentOrders?: Array<{
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user?: { firstName?: string; lastName?: string };
  }>;
  revenueByMonth?: Array<{
    month: string;
    revenue: number;
    orders: number;
    expenses: number;
  }>;
}
