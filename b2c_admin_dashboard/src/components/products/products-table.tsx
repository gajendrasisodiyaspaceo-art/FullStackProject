"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Product } from "@/types/product";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { Layers, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

interface ProductsTableProps {
  onDelete: (product: Product) => void;
}

export function getProductsColumns({
  onDelete,
}: ProductsTableProps): ColumnDef<Product>[] {
  return [
    {
      accessorKey: "name",
      header: "Product",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.images?.[0] && (
            <img
              src={row.original.images[0].url}
              alt=""
              className="h-10 w-10 rounded object-cover"
            />
          )}
          <div>
            <p className="font-medium max-w-[200px] truncate">
              {row.original.name.en}
            </p>
            <p className="text-xs text-muted-foreground">{row.original.sku}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "basePrice",
      header: "Price",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">
            {formatCurrency(row.original.basePrice)}
          </p>
          {row.original.salePrice && (
            <p className="text-xs text-green-600">
              Sale: {formatCurrency(row.original.salePrice)}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "stockQuantity",
      header: "Stock",
      cell: ({ row }) => {
        const stock = row.original.stockQuantity;
        const threshold = row.original.lowStockThreshold;
        return (
          <span
            className={
              stock <= threshold
                ? "text-red-600 font-medium"
                : "text-foreground"
            }
          >
            {stock}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <div className="flex gap-1">
          {row.original.isDraft ? (
            <Badge variant="secondary">Draft</Badge>
          ) : (
            <Badge variant="default">Published</Badge>
          )}
          {row.original.isFeatured && (
            <Badge variant="outline" className="text-yellow-600 border-yellow-600">
              Featured
            </Badge>
          )}
        </div>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/products/${row.original._id}`}>
              <Pencil className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild title="Variants">
            <Link href={`/products/${row.original._id}/variants`}>
              <Layers className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Delete"
            onClick={() => onDelete(row.original)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];
}
