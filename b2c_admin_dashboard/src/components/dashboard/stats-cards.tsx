"use client";

import { DashboardStats } from "@/types/dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
  ShoppingCart,
  Clock,
  CheckCircle2,
  Truck,
  Package,
  XCircle,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

interface StatsCardsProps {
  stats: DashboardStats;
}

interface ColoredStatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  accentBorder: string;
}

function ColoredStatCard({
  title,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  accentBorder,
}: ColoredStatCardProps) {
  return (
    <Card className={`relative overflow-hidden border-l-4 ${accentBorder}`}>
      <CardContent className="flex items-center gap-4 p-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconBg}`}
        >
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {title}
          </p>
          <p className="text-xl font-bold truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Orders",
      value: stats.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      iconBg: "bg-blue-100 dark:bg-blue-950",
      iconColor: "text-blue-600 dark:text-blue-400",
      accentBorder: "border-l-blue-500",
    },
    {
      title: "Pending",
      value: stats.pendingOrders.toLocaleString(),
      icon: Clock,
      iconBg: "bg-yellow-100 dark:bg-yellow-950",
      iconColor: "text-yellow-600 dark:text-yellow-400",
      accentBorder: "border-l-yellow-500",
    },
    {
      title: "Processing",
      value: stats.processingOrders.toLocaleString(),
      icon: Package,
      iconBg: "bg-indigo-100 dark:bg-indigo-950",
      iconColor: "text-indigo-600 dark:text-indigo-400",
      accentBorder: "border-l-indigo-500",
    },
    {
      title: "Shipped",
      value: stats.shippedOrders.toLocaleString(),
      icon: Truck,
      iconBg: "bg-purple-100 dark:bg-purple-950",
      iconColor: "text-purple-600 dark:text-purple-400",
      accentBorder: "border-l-purple-500",
    },
    {
      title: "Delivered",
      value: stats.deliveredOrders.toLocaleString(),
      icon: CheckCircle2,
      iconBg: "bg-emerald-100 dark:bg-emerald-950",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      accentBorder: "border-l-emerald-500",
    },
    {
      title: "Cancelled",
      value: stats.cancelledOrders.toLocaleString(),
      icon: XCircle,
      iconBg: "bg-red-100 dark:bg-red-950",
      iconColor: "text-red-600 dark:text-red-400",
      accentBorder: "border-l-red-500",
    },
    {
      title: "Total Sales",
      value: formatCurrency(stats.totalRevenue),
      icon: TrendingUp,
      iconBg: "bg-teal-100 dark:bg-teal-950",
      iconColor: "text-teal-600 dark:text-teal-400",
      accentBorder: "border-l-teal-500",
    },
    {
      title: "Last Payment",
      value: formatCurrency(stats.lastPayment),
      icon: CreditCard,
      iconBg: "bg-orange-100 dark:bg-orange-950",
      iconColor: "text-orange-600 dark:text-orange-400",
      accentBorder: "border-l-orange-500",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <ColoredStatCard key={card.title} {...card} />
      ))}
    </div>
  );
}
