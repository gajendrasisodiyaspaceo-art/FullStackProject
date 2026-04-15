"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency, formatRelativeDate } from "@/lib/utils";
import { TrendingUp } from "lucide-react";

interface ActivityOverviewProps {
  orders?: Array<{
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user?: { firstName?: string; lastName?: string };
  }>;
}

const STATUS_DOT_COLORS: Record<string, string> = {
  pending: "bg-yellow-500",
  confirmed: "bg-blue-500",
  processing: "bg-indigo-500",
  shipped: "bg-purple-500",
  out_for_delivery: "bg-orange-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-red-500",
  returned: "bg-gray-500",
  refunded: "bg-pink-500",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Order pending",
  confirmed: "Order confirmed",
  processing: "Processing order",
  shipped: "Order shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Order delivered",
  cancelled: "Order cancelled",
  returned: "Order returned",
  refunded: "Order refunded",
};

export function ActivityOverview({ orders }: ActivityOverviewProps) {
  if (!orders || orders.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Activity Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="flex h-[220px] items-center justify-center">
          <p className="text-sm text-muted-foreground">No recent activity</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">
            Activity Overview
          </CardTitle>
          <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            <span>+16% this month</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.map((order) => {
            const userName = order.user
              ? `${order.user.firstName || ""} ${order.user.lastName || ""}`.trim()
              : "Customer";
            const dotColor = STATUS_DOT_COLORS[order.status] || "bg-gray-400";
            const statusLabel = STATUS_LABELS[order.status] || order.status;

            return (
              <div key={order._id} className="flex items-start gap-3">
                <div className="mt-1.5 flex-shrink-0">
                  <span className={`block h-2.5 w-2.5 rounded-full ${dotColor}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-tight">
                    {statusLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground truncate">
                    {userName} &middot; {order.orderNumber} &middot;{" "}
                    {formatCurrency(order.total)}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatRelativeDate(order.createdAt)}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
