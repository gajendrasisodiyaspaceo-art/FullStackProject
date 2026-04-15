"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoriesService } from "@/services/categories.service";
import { PageHeader } from "@/components/shared/page-header";
import { CategoryTree } from "@/components/categories/category-tree";
import { CategoryFormDialog } from "@/components/categories/category-form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { CardsSkeleton } from "@/components/shared/loading-skeleton";
import { CategoryFormValues } from "@/lib/validators";
import { Category } from "@/types/category";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, FolderTree } from "lucide-react";

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | undefined>();
  const [deleteCategory, setDeleteCategory] = useState<Category | null>(null);

  const { data: categories, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesService.getCategories(),
    select: (res) => res.data.data,
  });

  const createMutation = useMutation({
    mutationFn: (values: CategoryFormValues) =>
      categoriesService.createCategory(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setFormOpen(false);
      toast.success("Category created");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error?.message || "Failed to create category";
      toast.error(message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: CategoryFormValues }) =>
      categoriesService.updateCategory(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setFormOpen(false);
      setEditingCategory(undefined);
      toast.success("Category updated");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error?.message || "Failed to update category";
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoriesService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setDeleteCategory(null);
      toast.success("Category deleted");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error?.message || "Failed to delete category";
      toast.error(message);
    },
  });

  const parentCategories = (categories || []).filter((c) => !c.parent);

  if (isLoading) return <CardsSkeleton count={3} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Manage product categories"
        actions={
          <Button
            onClick={() => {
              setEditingCategory(undefined);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          {!categories || categories.length === 0 ? (
            <EmptyState
              icon={FolderTree}
              title="No categories"
              description="Create your first category to organize products"
              action={
                <Button onClick={() => setFormOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Category
                </Button>
              }
            />
          ) : (
            <CategoryTree
              categories={categories}
              onEdit={(cat) => {
                setEditingCategory(cat);
                setFormOpen(true);
              }}
              onDelete={(cat) => setDeleteCategory(cat)}
            />
          )}
        </CardContent>
      </Card>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingCategory(undefined);
        }}
        category={editingCategory}
        parentCategories={parentCategories}
        onSubmit={(values) => {
          if (editingCategory) {
            updateMutation.mutate({ id: editingCategory._id, values });
          } else {
            createMutation.mutate(values);
          }
        }}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <ConfirmDialog
        open={!!deleteCategory}
        onOpenChange={() => setDeleteCategory(null)}
        title="Delete Category"
        description={`Are you sure you want to delete "${deleteCategory?.name.en}"? Categories with children cannot be deleted.`}
        confirmText="Delete"
        variant="destructive"
        onConfirm={() =>
          deleteCategory && deleteMutation.mutate(deleteCategory._id)
        }
      />
    </div>
  );
}
