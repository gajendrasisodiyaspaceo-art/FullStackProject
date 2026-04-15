"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { variantFormSchema, VariantFormValues } from "@/lib/validators";
import { ProductVariant } from "@/types/product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { useState } from "react";

interface VariantFormProps {
  variant?: ProductVariant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: VariantFormValues) => void;
  isSubmitting: boolean;
}

export function VariantForm({
  variant,
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: VariantFormProps) {
  const [attrKey, setAttrKey] = useState("");
  const [attrValue, setAttrValue] = useState("");

  const { register, watch, setValue, handleSubmit, formState: { errors } } =
    useForm<VariantFormValues>({
      resolver: zodResolver(variantFormSchema),
      defaultValues: {
        sku: variant?.sku || "",
        attributes: variant?.attributes || {},
        price: variant?.price || 0,
        salePrice: variant?.salePrice || undefined,
        stockQuantity: variant?.stockQuantity || 0,
        lowStockThreshold: variant?.lowStockThreshold || 10,
        isActive: variant?.isActive ?? true,
      },
    });

  const attributes = watch("attributes");

  const addAttribute = () => {
    if (attrKey && attrValue) {
      setValue("attributes", { ...attributes, [attrKey]: attrValue });
      setAttrKey("");
      setAttrValue("");
    }
  };

  const removeAttribute = (key: string) => {
    const updated = { ...attributes };
    delete updated[key];
    setValue("attributes", updated);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {variant ? "Edit Variant" : "Add Variant"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="variant-sku">SKU</Label>
            <Input id="variant-sku" {...register("sku")} />
            {errors.sku && (
              <p className="text-xs text-destructive">{errors.sku.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Attributes</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Key (e.g., Color)"
                value={attrKey}
                onChange={(e) => setAttrKey(e.target.value)}
              />
              <Input
                placeholder="Value (e.g., Red)"
                value={attrValue}
                onChange={(e) => setAttrValue(e.target.value)}
              />
              <Button type="button" variant="secondary" onClick={addAttribute}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(attributes).map(([key, value]) => (
                <span
                  key={key}
                  className="inline-flex items-center gap-1 bg-muted px-2 py-1 rounded text-sm"
                >
                  {key}: {value}
                  <button
                    type="button"
                    onClick={() => removeAttribute(key)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="variant-price">Price (SAR)</Label>
              <Input
                id="variant-price"
                type="number"
                step="0.01"
                {...register("price")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="variant-salePrice">Sale Price (SAR)</Label>
              <Input
                id="variant-salePrice"
                type="number"
                step="0.01"
                {...register("salePrice")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="variant-stock">Stock</Label>
              <Input
                id="variant-stock"
                type="number"
                {...register("stockQuantity")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="variant-threshold">Low Stock Threshold</Label>
              <Input
                id="variant-threshold"
                type="number"
                {...register("lowStockThreshold")}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="variant-active"
              checked={watch("isActive")}
              onCheckedChange={(v) => setValue("isActive", v)}
            />
            <Label htmlFor="variant-active">Active</Label>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {variant ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
