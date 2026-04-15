"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Coupon } from "@/types/coupon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { COUPON_TYPE_LABELS } from "@/lib/constants";
import { Pencil } from "lucide-react";
import Link from "next/link";

export const couponsColumns: ColumnDef<Coupon>[] = [
  {
    accessorKey: "code",
    header: "Code",
    cell: ({ row }) => (
      <span className="font-mono font-medium">{row.original.code}</span>
    ),
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => (
      <Badge variant="outline">
        {COUPON_TYPE_LABELS[row.original.type] || row.original.type}
      </Badge>
    ),
  },
  {
    accessorKey: "value",
    header: "Value",
    cell: ({ row }) => {
      const { type, value } = row.original;
      if (type === "percentage") return `${value}%`;
      if (type === "fixed") return formatCurrency(value);
      return "Free Shipping";
    },
  },
  {
    accessorKey: "usage",
    header: "Usage",
    cell: ({ row }) => (
      <span className="text-sm">
        {row.original.usedCount}
        {row.original.usageLimit ? ` / ${row.original.usageLimit}` : ""}
      </span>
    ),
  },
  {
    accessorKey: "dates",
    header: "Period",
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">
        {formatDate(row.original.startDate)} - {formatDate(row.original.endDate)}
      </span>
    ),
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const { isActive, usageLimit, usedCount } = row.original;
      const isExhausted = usageLimit != null && usedCount >= usageLimit;
      const status = isExhausted ? "exhausted" : isActive ? "active" : "inactive";
      return <StatusBadge status={status} />;
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/coupons/${row.original._id}`}>
          <Pencil className="h-4 w-4" />
        </Link>
      </Button>
    ),
  },
];
