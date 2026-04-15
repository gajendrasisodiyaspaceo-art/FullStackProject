"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsService } from "@/services/products.service";
import { PageHeader } from "@/components/shared/page-header";
import { VariantForm } from "@/components/products/variant-form";
import { VariantFormValues } from "@/lib/validators";
import { ProductVariant } from "@/types/product";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { DetailSkeleton } from "@/components/shared/loading-skeleton";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, Layers } from "lucide-react";
import { useState } from "react";

export default function VariantsPage() {
  const params = useParams();
  const productId = params.id as string;
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => productsService.getProductById(productId),
    select: (res) => res.data.data,
  });

  const addMutation = useMutation({
    mutationFn: (values: VariantFormValues) =>
      productsService.addVariant(productId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      setFormOpen(false);
      toast.success("Variant added");
    },
    onError: () => toast.error("Failed to add variant"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ variantId, values }: { variantId: string; values: VariantFormValues }) =>
      productsService.updateVariant(productId, variantId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      setFormOpen(false);
      setEditingVariant(undefined);
      toast.success("Variant updated");
    },
    onError: () => toast.error("Failed to update variant"),
  });

  const deleteMutation = useMutation({
    mutationFn: (variantId: string) =>
      productsService.deleteVariant(productId, variantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      setDeleteId(null);
      toast.success("Variant deleted");
    },
    onError: () => toast.error("Failed to delete variant"),
  });

  if (isLoading) return <DetailSkeleton />;
  if (!product) return null;

  const variants = (product.variants || []) as ProductVariant[];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Variants: ${product.name.en}`}
        backHref={`/products/${productId}`}
        actions={
          <Button onClick={() => { setEditingVariant(undefined); setFormOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Variant
          </Button>
        }
      />

      {variants.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No variants"
          description="Add variants for different sizes, colors, etc."
          action={
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Variant
            </Button>
          }
        />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Attributes</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variants.map((variant) => (
                <TableRow key={variant._id}>
                  <TableCell className="font-medium">{variant.sku}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(variant.attributes || {}).map(
                        ([key, val]) => (
                          <Badge key={key} variant="outline" className="text-xs">
                            {key}: {val}
                          </Badge>
                        )
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {formatCurrency(variant.price)}
                    {variant.salePrice && (
                      <span className="text-xs text-green-600 ml-1">
                        ({formatCurrency(variant.salePrice)})
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{variant.stockQuantity}</TableCell>
                  <TableCell>
                    <Badge variant={variant.isActive ? "default" : "secondary"}>
                      {variant.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingVariant(variant);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(variant._id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <VariantForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingVariant(undefined);
        }}
        variant={editingVariant}
        onSubmit={(values) => {
          if (editingVariant) {
            updateMutation.mutate({
              variantId: editingVariant._id,
              values,
            });
          } else {
            addMutation.mutate(values);
          }
        }}
        isSubmitting={addMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Delete Variant"
        description="Are you sure you want to delete this variant?"
        confirmText="Delete"
        variant="destructive"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
      />
    </div>
  );
}
