"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Review } from "@/types/review";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, truncate } from "@/lib/utils";
import { Check, Trash2, Star } from "lucide-react";

interface ReviewsTableProps {
  onApprove: (id: string) => void;
  onDelete: (id: string) => void;
  onViewDetail: (review: Review) => void;
}

export function getReviewsColumns({
  onApprove,
  onDelete,
  onViewDetail,
}: ReviewsTableProps): ColumnDef<Review>[] {
  return [
    {
      accessorKey: "product",
      header: "Product",
      cell: ({ row }) => {
        const product = row.original.product;
        return typeof product === "object" ? product.name.en : product;
      },
    },
    {
      accessorKey: "user",
      header: "User",
      cell: ({ row }) => {
        const user = row.original.user;
        if (typeof user === "object") {
          return (
            <div>
              <p className="text-sm">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          );
        }
        return user;
      },
    },
    {
      accessorKey: "rating",
      header: "Rating",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">{row.original.rating}</span>
        </div>
      ),
    },
    {
      accessorKey: "comment",
      header: "Comment",
      cell: ({ row }) => (
        <button
          onClick={() => onViewDetail(row.original)}
          className="text-sm text-left hover:underline"
        >
          {truncate(row.original.comment || "No comment", 50)}
        </button>
      ),
    },
    {
      accessorKey: "isApproved",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isApproved ? "default" : "secondary"}>
          {row.original.isApproved ? "Approved" : "Pending"}
        </Badge>
      ),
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
        <div className="flex items-center gap-1">
          {!row.original.isApproved && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onApprove(row.original._id)}
            >
              <Check className="h-4 w-4 text-green-600" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(row.original._id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];
}
