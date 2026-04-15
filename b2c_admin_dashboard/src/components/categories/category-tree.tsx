"use client";

import { Category } from "@/types/category";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, Pencil, Trash2, FolderTree } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface CategoryTreeProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

function CategoryNode({
  category,
  children,
  onEdit,
  onDelete,
  level,
}: {
  category: Category;
  children: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  level: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = children.length > 0;

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2 py-2 px-3 rounded-md hover:bg-accent/50 group",
          level > 0 && "ml-6"
        )}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          className={cn(
            "shrink-0 transition-transform",
            !hasChildren && "invisible"
          )}
        >
          <ChevronRight
            className={cn("h-4 w-4", expanded && "rotate-90")}
          />
        </button>
        <FolderTree className="h-4 w-4 text-muted-foreground shrink-0" />
        <div className="flex-1 min-w-0">
          <span className="font-medium text-sm">{category.name.en}</span>
          {category.name.ar && (
            <span className="text-xs text-muted-foreground ml-2" dir="rtl">
              {category.name.ar}
            </span>
          )}
        </div>
        <Badge variant="outline" className="text-xs">
          {category.productCount} products
        </Badge>
        {!category.isActive && (
          <Badge variant="secondary" className="text-xs">
            Inactive
          </Badge>
        )}
        <div className="opacity-0 group-hover:opacity-100 flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onEdit(category)}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onDelete(category)}
          >
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      </div>
      {expanded && hasChildren && (
        <div>
          {children
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((child) => (
              <CategoryNode
                key={child._id}
                category={child}
                children={[]}
                onEdit={onEdit}
                onDelete={onDelete}
                level={level + 1}
              />
            ))}
        </div>
      )}
    </div>
  );
}

export function CategoryTree({
  categories,
  onEdit,
  onDelete,
}: CategoryTreeProps) {
  const rootCategories = categories
    .filter((c) => !c.parent)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const getChildren = (parentId: string) =>
    categories
      .filter(
        (c) =>
          c.parent &&
          (typeof c.parent === "string"
            ? c.parent === parentId
            : c.parent._id === parentId)
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-1">
      {rootCategories.map((category) => (
        <CategoryNode
          key={category._id}
          category={category}
          children={getChildren(category._id)}
          onEdit={onEdit}
          onDelete={onDelete}
          level={0}
        />
      ))}
    </div>
  );
}
