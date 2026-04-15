"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productFormSchema, ProductFormValues } from "@/lib/validators";
import { Product, ProductImage } from "@/types/product";
import { Category } from "@/types/category";
import { productsService } from "@/services/products.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BilingualInput } from "@/components/shared/bilingual-input";
import { BilingualTextarea } from "@/components/shared/bilingual-textarea";
import { ImageUpload } from "@/components/shared/image-upload";
import { toast } from "sonner";
import { Loader2, Trash2, ImageIcon } from "lucide-react";

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  onSubmit: (values: ProductFormValues) => void;
  isSubmitting: boolean;
  productId?: string;
  onPendingImages?: (images: File[]) => void;
}

const FIELD_TAB_MAP: Record<string, string> = {
  name: "basic",
  slug: "basic",
  sku: "basic",
  brand: "basic",
  description: "basic",
  shortDescription: "basic",
  basePrice: "pricing",
  salePrice: "pricing",
  taxRate: "pricing",
  currency: "pricing",
  stockQuantity: "inventory",
  lowStockThreshold: "inventory",
  safetyStock: "inventory",
  allowBackorder: "inventory",
  hasVariants: "inventory",
  category: "category",
  subcategory: "category",
  seo: "seo",
  isActive: "settings",
  isDraft: "settings",
  isFeatured: "settings",
  tags: "tags",
};

const TAB_ORDER = ["basic", "pricing", "inventory", "category", "seo", "settings", "tags", "images"];

function getFirstErrorTab(errors: Record<string, any>): string | null {
  const errorTabs = Object.keys(errors)
    .map((field) => FIELD_TAB_MAP[field])
    .filter(Boolean);

  if (errorTabs.length === 0) return null;

  return TAB_ORDER.find((tab) => errorTabs.includes(tab)) || null;
}

export function ProductForm({
  product,
  categories,
  onSubmit,
  isSubmitting,
  productId,
  onPendingImages,
}: ProductFormProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name || { en: "", ar: "" },
      slug: product?.slug || { en: "", ar: "" },
      description: product?.description || { en: "", ar: "" },
      shortDescription: product?.shortDescription || { en: "", ar: "" },
      sku: product?.sku || "",
      category:
        typeof product?.category === "object"
          ? product.category._id
          : product?.category || "",
      subcategory:
        typeof product?.subcategory === "object"
          ? product.subcategory._id
          : product?.subcategory || "",
      brand: product?.brand || "",
      basePrice: product?.basePrice || 0,
      salePrice: product?.salePrice || undefined,
      currency: product?.currency || "SAR",
      taxRate: product?.taxRate ?? 15,
      hasVariants: product?.hasVariants || false,
      stockQuantity: product?.stockQuantity || 0,
      lowStockThreshold: product?.lowStockThreshold || 10,
      safetyStock: product?.safetyStock || 5,
      allowBackorder: product?.allowBackorder || false,
      isActive: product?.isActive ?? true,
      isDraft: product?.isDraft ?? true,
      isFeatured: product?.isFeatured || false,
      tags: product?.tags || [],
      seo: product?.seo || {
        metaTitle: { en: "", ar: "" },
        metaDescription: { en: "", ar: "" },
        keywords: [],
      },
    },
  });

  const { register, watch, setValue, handleSubmit, formState: { errors } } = form;

  const parentCategories = categories.filter((c) => !c.parent);
  const selectedCategory = watch("category");
  const childCategories = categories.filter(
    (c) =>
      c.parent &&
      (typeof c.parent === "string"
        ? c.parent === selectedCategory
        : c.parent._id === selectedCategory)
  );

  const [activeTab, setActiveTab] = useState("basic");
  const queryClient = useQueryClient();
  const [newImages, setNewImages] = useState<File[]>([]);

  const handleNewImages = (images: File[]) => {
    setNewImages(images);
    if (onPendingImages) onPendingImages(images);
  };

  const uploadMutation = useMutation({
    mutationFn: (formData: FormData) =>
      productsService.uploadImages(productId!, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      setNewImages([]);
      toast.success("Images uploaded successfully");
    },
    onError: () => {
      toast.error("Failed to upload images");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (imageId: string) =>
      productsService.deleteImage(productId!, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      toast.success("Image deleted");
    },
    onError: () => {
      toast.error("Failed to delete image");
    },
  });

  const handleUploadImages = () => {
    if (newImages.length === 0) return;
    const formData = new FormData();
    newImages.forEach((file) => formData.append("images", file));
    uploadMutation.mutate(formData);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, (errors) => {
        const firstErrorTab = getFirstErrorTab(errors);
        if (firstErrorTab) setActiveTab(firstErrorTab);
      })}
      className="space-y-6"
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="category">Category</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
          <TabsTrigger value="images">Images</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Product name, description, and details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <BilingualInput
                label="Name"
                required
                valueEn={watch("name.en")}
                valueAr={watch("name.ar")}
                onChangeEn={(v) => setValue("name.en", v)}
                onChangeAr={(v) => setValue("name.ar", v)}
                error={{
                  en: errors.name?.en?.message,
                  ar: errors.name?.ar?.message,
                }}
              />
              <BilingualInput
                label="Slug"
                required
                valueEn={watch("slug.en")}
                valueAr={watch("slug.ar")}
                onChangeEn={(v) => setValue("slug.en", v)}
                onChangeAr={(v) => setValue("slug.ar", v)}
              />
              <div className="space-y-1.5">
                <Label htmlFor="sku">
                  SKU <span className="text-destructive">*</span>
                </Label>
                <Input id="sku" {...register("sku")} />
                {errors.sku && (
                  <p className="text-xs text-destructive">{errors.sku.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="brand">Brand</Label>
                <Input id="brand" {...register("brand")} />
              </div>
              <BilingualTextarea
                label="Description"
                valueEn={watch("description.en") || ""}
                valueAr={watch("description.ar") || ""}
                onChangeEn={(v) => setValue("description.en", v)}
                onChangeAr={(v) => setValue("description.ar", v)}
              />
              <BilingualTextarea
                label="Short Description"
                valueEn={watch("shortDescription.en") || ""}
                valueAr={watch("shortDescription.ar") || ""}
                onChangeEn={(v) => setValue("shortDescription.en", v)}
                onChangeAr={(v) => setValue("shortDescription.ar", v)}
                rows={2}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="basePrice">
                    Base Price (SAR) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="basePrice"
                    type="number"
                    step="0.01"
                    {...register("basePrice")}
                  />
                  {errors.basePrice && (
                    <p className="text-xs text-destructive">
                      {errors.basePrice.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="salePrice">Sale Price (SAR)</Label>
                  <Input
                    id="salePrice"
                    type="number"
                    step="0.01"
                    {...register("salePrice")}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    step="0.01"
                    {...register("taxRate")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="currency">Currency</Label>
                  <Input id="currency" {...register("currency")} disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <CardTitle>Inventory</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="stockQuantity">Stock Quantity</Label>
                  <Input
                    id="stockQuantity"
                    type="number"
                    {...register("stockQuantity")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                  <Input
                    id="lowStockThreshold"
                    type="number"
                    {...register("lowStockThreshold")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="safetyStock">Safety Stock</Label>
                  <Input
                    id="safetyStock"
                    type="number"
                    {...register("safetyStock")}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="allowBackorder"
                  checked={watch("allowBackorder")}
                  onCheckedChange={(v) => setValue("allowBackorder", v)}
                />
                <Label htmlFor="allowBackorder">Allow Backorder</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="hasVariants"
                  checked={watch("hasVariants")}
                  onCheckedChange={(v) => setValue("hasVariants", v)}
                />
                <Label htmlFor="hasVariants">Has Variants</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="category">
          <Card>
            <CardHeader>
              <CardTitle>Category</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={watch("category")}
                  onValueChange={(v) => {
                    setValue("category", v);
                    setValue("subcategory", "");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {parentCategories.map((cat) => (
                      <SelectItem key={cat._id} value={cat._id}>
                        {cat.name.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p className="text-xs text-destructive">
                    {errors.category.message}
                  </p>
                )}
              </div>
              {childCategories.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Subcategory</Label>
                  <Select
                    value={watch("subcategory") || ""}
                    onValueChange={(v) => setValue("subcategory", v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select subcategory" />
                    </SelectTrigger>
                    <SelectContent>
                      {childCategories.map((cat) => (
                        <SelectItem key={cat._id} value={cat._id}>
                          {cat.name.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle>SEO</CardTitle>
              <CardDescription>Search engine optimization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <BilingualInput
                label="Meta Title"
                valueEn={watch("seo.metaTitle.en") || ""}
                valueAr={watch("seo.metaTitle.ar") || ""}
                onChangeEn={(v) => setValue("seo.metaTitle.en", v)}
                onChangeAr={(v) => setValue("seo.metaTitle.ar", v)}
              />
              <BilingualTextarea
                label="Meta Description"
                valueEn={watch("seo.metaDescription.en") || ""}
                valueAr={watch("seo.metaDescription.ar") || ""}
                onChangeEn={(v) => setValue("seo.metaDescription.en", v)}
                onChangeAr={(v) => setValue("seo.metaDescription.ar", v)}
                rows={2}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="isActive"
                  checked={watch("isActive")}
                  onCheckedChange={(v) => setValue("isActive", v)}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isDraft"
                  checked={watch("isDraft")}
                  onCheckedChange={(v) => setValue("isDraft", v)}
                />
                <Label htmlFor="isDraft">Draft</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isFeatured"
                  checked={watch("isFeatured")}
                  onCheckedChange={(v) => setValue("isFeatured", v)}
                />
                <Label htmlFor="isFeatured">Featured</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tags">
          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={watch("tags")?.join(", ")}
                  onChange={(e) =>
                    setValue(
                      "tags",
                      e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean)
                    )
                  }
                  placeholder="tag1, tag2, tag3"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="images">
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
              <CardDescription>
                Upload and manage product images
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {product?.images && product.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {product.images.map((image: ProductImage) => (
                    <div
                      key={image._id}
                      className="relative group rounded-lg overflow-hidden border"
                    >
                      <img
                        src={image.url}
                        alt={image.alt?.en || "Product image"}
                        className="w-full h-32 object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => deleteMutation.mutate(image._id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <ImageUpload
                images={newImages}
                onImagesChange={handleNewImages}
                maxFiles={10}
                disabled={uploadMutation.isPending}
              />

              {newImages.length > 0 && productId && (
                <Button
                  type="button"
                  onClick={handleUploadImages}
                  disabled={uploadMutation.isPending}
                >
                  {uploadMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ImageIcon className="mr-2 h-4 w-4" />
                  )}
                  Upload {newImages.length} Image{newImages.length !== 1 ? "s" : ""}
                </Button>
              )}

              {newImages.length > 0 && !productId && (
                <p className="text-sm text-muted-foreground">
                  {newImages.length} image{newImages.length !== 1 ? "s" : ""} selected. They will be uploaded when you create the product.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {product ? "Update Product" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
