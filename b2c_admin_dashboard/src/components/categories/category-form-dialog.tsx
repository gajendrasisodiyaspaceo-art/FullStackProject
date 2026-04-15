"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categoryFormSchema, CategoryFormValues } from "@/lib/validators";
import { Category } from "@/types/category";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BilingualInput } from "@/components/shared/bilingual-input";
import { BilingualTextarea } from "@/components/shared/bilingual-textarea";
import { Loader2 } from "lucide-react";

interface CategoryFormDialogProps {
  category?: Category;
  parentCategories: Category[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: CategoryFormValues) => void;
  isSubmitting: boolean;
}

export function CategoryFormDialog({
  category,
  parentCategories,
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: CategoryFormDialogProps) {
  const { register, watch, setValue, handleSubmit, formState: { errors } } =
    useForm<CategoryFormValues>({
      resolver: zodResolver(categoryFormSchema),
      defaultValues: {
        name: category?.name || { en: "", ar: "" },
        slug: category?.slug || { en: "", ar: "" },
        description: category?.description || { en: "", ar: "" },
        image: category?.image || "",
        icon: category?.icon || "",
        parent:
          typeof category?.parent === "object"
            ? category?.parent?._id || null
            : category?.parent || null,
        level: category?.level || 0,
        sortOrder: category?.sortOrder || 0,
        isActive: category?.isActive ?? true,
      },
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {category ? "Edit Category" : "Add Category"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            error={{
              en: errors.slug?.en?.message,
              ar: errors.slug?.ar?.message,
            }}
          />
          <BilingualTextarea
            label="Description"
            valueEn={watch("description.en") || ""}
            valueAr={watch("description.ar") || ""}
            onChangeEn={(v) => setValue("description.en", v)}
            onChangeAr={(v) => setValue("description.ar", v)}
            rows={2}
          />

          <div className="space-y-1.5">
            <Label>Parent Category</Label>
            <Select
              value={watch("parent") || "none"}
              onValueChange={(v) =>
                setValue("parent", v === "none" ? null : v)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="No parent (root)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No parent (root)</SelectItem>
                {parentCategories
                  .filter((c) => c._id !== category?._id)
                  .map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name.en}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sortOrder">Sort Order</Label>
              <Input
                id="sortOrder"
                type="number"
                {...register("sortOrder")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="icon">Icon</Label>
              <Input id="icon" {...register("icon")} placeholder="e.g., shirt" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="cat-active"
              checked={watch("isActive")}
              onCheckedChange={(v) => setValue("isActive", v)}
            />
            <Label htmlFor="cat-active">Active</Label>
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
              {category ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
