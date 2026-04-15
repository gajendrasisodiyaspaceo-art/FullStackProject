"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency, formatRelativeDate } from "@/lib/utils";
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/constants";

interface RecentOrdersProps {
  orders?: Array<{
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user?: { firstName?: string; lastName?: string };
  }>;
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  if (!orders || orders.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>Latest orders from your store</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {order.orderNumber}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.user?.firstName} {order.user?.lastName} &middot;{" "}
                  {formatRelativeDate(order.createdAt)}
                </p>
              </div>
              <StatusBadge
                status={order.status}
                colorMap={ORDER_STATUS_COLORS}
                labelMap={ORDER_STATUS_LABELS}
              />
              <span className="text-sm font-medium">
                {formatCurrency(order.total)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
