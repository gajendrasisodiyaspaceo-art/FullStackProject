"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { productsService } from "@/services/products.service";
import { categoriesService } from "@/services/categories.service";
import { PageHeader } from "@/components/shared/page-header";
import { ProductForm } from "@/components/products/product-form";
import { ProductFormValues } from "@/lib/validators";
import { toast } from "sonner";

export default function NewProductPage() {
  const router = useRouter();
  const pendingImagesRef = useRef<File[]>([]);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesService.getCategories(),
    select: (res) => res.data.data,
  });

  const mutation = useMutation({
    mutationFn: (values: ProductFormValues) =>
      productsService.createProduct(values),
    onSuccess: async (res) => {
      const newProductId = res.data.data._id;

      if (pendingImagesRef.current.length > 0) {
        try {
          const formData = new FormData();
          pendingImagesRef.current.forEach((file) =>
            formData.append("images", file)
          );
          await productsService.uploadImages(newProductId, formData);
          toast.success("Product created with images");
        } catch {
          toast.success("Product created, but image upload failed");
        }
      } else {
        toast.success("Product created successfully");
      }

      router.push(`/products/${newProductId}`);
    },
    onError: () => {
      toast.error("Failed to create product");
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="New Product" backHref="/products" />
      <ProductForm
        categories={categories || []}
        onSubmit={(values) => mutation.mutate(values)}
        isSubmitting={mutation.isPending}
        onPendingImages={(images) => {
          pendingImagesRef.current = images;
        }}
      />
    </div>
  );
}
