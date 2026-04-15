"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface RevenueChartProps {
  data?: Array<{ month: string; revenue: number; orders: number; expenses: number }>;
  totalRevenue?: number;
}

export function RevenueChart({ data, totalRevenue = 0 }: RevenueChartProps) {
  if (!data || data.length === 0) return null;

  const totalExpenses = data.reduce((sum, item) => sum + item.expenses, 0);
  const totalEarnings = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalProfit = totalEarnings - totalExpenses;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Total Profit</CardTitle>
            <p className="mt-1 text-3xl font-bold text-foreground">
              {formatCurrency(totalProfit)}
            </p>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-emerald-500" />
              <span className="text-muted-foreground">
                Earning: {formatCurrency(totalEarnings)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-red-500" />
              <span className="text-muted-foreground">
                Expense: {formatCurrency(totalExpenses)}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} barGap={4}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              className="stroke-muted"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              className="text-muted-foreground"
              fontSize={12}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              className="text-muted-foreground"
              fontSize={12}
              tickFormatter={(value) =>
                value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
              }
            />
            <Tooltip
              formatter={(value, name) => [
                formatCurrency(Number(value)),
                name,
              ]}
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                color: "var(--card-foreground)",
              }}
            />
            <Bar
              dataKey="revenue"
              name="Earning"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
            <Bar
              dataKey="expenses"
              name="Expense"
              fill="#ef4444"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 flex justify-center">
          <Button variant="outline" size="sm">
            View Report
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
