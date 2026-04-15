"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { EarningsChart } from "@/components/dashboard/earnings-chart";
import { OrdersChart } from "@/components/dashboard/orders-chart";
import { ProfitChart } from "@/components/dashboard/profit-chart";
import { ActivityOverview } from "@/components/dashboard/activity-overview";
import { CardsSkeleton } from "@/components/shared/loading-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => dashboardService.getStats(),
    select: (res) => res.data.data,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        description="Overview of your store"
      />

      {isLoading ? (
        <>
          <CardsSkeleton count={8} />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-[300px] rounded-lg" />
            <Skeleton className="h-[300px] rounded-lg" />
            <Skeleton className="h-[300px] rounded-lg" />
            <Skeleton className="h-[300px] rounded-lg" />
          </div>
          <Skeleton className="h-[450px] rounded-lg" />
        </>
      ) : data ? (
        <>
          {/* Row 1: 5 stat cards */}
          <StatsCards stats={data} />

          {/* Row 2: 4 equal columns — Earnings, Orders, Profit, Activity */}
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <EarningsChart data={data} />
            <OrdersChart data={data.revenueByMonth} />
            <ProfitChart data={data.revenueByMonth} />
            <ActivityOverview orders={data.recentOrders} />
          </div>

          {/* Row 3: Full-width Total Profit chart */}
          <RevenueChart
            data={data.revenueByMonth}
            totalRevenue={data.totalRevenue}
          />
        </>
      ) : null}
    </div>
  );
}
