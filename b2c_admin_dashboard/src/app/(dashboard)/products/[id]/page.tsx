"use client";

import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsService } from "@/services/products.service";
import { categoriesService } from "@/services/categories.service";
import { PageHeader } from "@/components/shared/page-header";
import { ProductForm } from "@/components/products/product-form";
import { ProductFormValues } from "@/lib/validators";
import { DetailSkeleton } from "@/components/shared/loading-skeleton";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import Link from "next/link";
import { Layers, Trash2 } from "lucide-react";

export default function EditProductPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: product, isLoading: productLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => productsService.getProductById(id),
    select: (res) => res.data.data,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesService.getCategories(),
    select: (res) => res.data.data,
  });

  const updateMutation = useMutation({
    mutationFn: (values: ProductFormValues) =>
      productsService.updateProduct(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", id] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product updated successfully");
    },
    onError: () => {
      toast.error("Failed to update product");
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => productsService.publishProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", id] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product publish status toggled");
    },
    onError: () => {
      toast.error("Failed to toggle publish status");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => productsService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted successfully");
      router.push("/products");
    },
    onError: () => {
      toast.error("Failed to delete product");
    },
  });

  if (productLoading) return <DetailSkeleton />;
  if (!product) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit: ${product.name.en}`}
        backHref="/products"
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={`/products/${id}/variants`}>
                <Layers className="mr-2 h-4 w-4" />
                Variants
              </Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => publishMutation.mutate()}
              disabled={publishMutation.isPending}
            >
              {product.isDraft ? "Publish" : "Unpublish"}
            </Button>
            <Button
              variant="destructive"
              size="icon"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        }
      />

      <ProductForm
        product={product}
        categories={categories || []}
        onSubmit={(values) => updateMutation.mutate(values)}
        isSubmitting={updateMutation.isPending}
        productId={id}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
