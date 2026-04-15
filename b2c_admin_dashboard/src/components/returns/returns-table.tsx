"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ReturnRequest } from "@/types/return";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { RETURN_STATUS_COLORS, RETURN_STATUS_LABELS } from "@/lib/constants";
import { Eye } from "lucide-react";
import Link from "next/link";

export const returnsColumns: ColumnDef<ReturnRequest>[] = [
  {
    accessorKey: "returnNumber",
    header: "Return #",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.returnNumber}</span>
    ),
  },
  {
    accessorKey: "order",
    header: "Order",
    cell: ({ row }) => {
      const order = row.original.order;
      return typeof order === "object" ? order.orderNumber : order;
    },
  },
  {
    accessorKey: "user",
    header: "Customer",
    cell: ({ row }) => {
      const user = row.original.user;
      if (typeof user === "object") {
        return `${user.firstName || ""} ${user.lastName || ""}`.trim();
      }
      return user;
    },
  },
  {
    accessorKey: "items",
    header: "Items",
    cell: ({ row }) => (
      <span className="text-sm">{row.original.items.length} item(s)</span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge
        status={row.original.status}
        colorMap={RETURN_STATUS_COLORS}
        labelMap={RETURN_STATUS_LABELS}
      />
    ),
  },
  {
    accessorKey: "refundAmount",
    header: "Refund",
    cell: ({ row }) =>
      row.original.refundAmount
        ? formatCurrency(row.original.refundAmount)
        : "-",
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => (
      <span className="text-sm">{formatDate(row.original.createdAt)}</span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/returns/${row.original._id}`}>
          <Eye className="h-4 w-4" />
        </Link>
      </Button>
    ),
  },
];
