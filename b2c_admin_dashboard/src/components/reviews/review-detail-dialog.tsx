"use client";

import { Review } from "@/types/review";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface ReviewDetailDialogProps {
  review: Review | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReviewDetailDialog({
  review,
  open,
  onOpenChange,
}: ReviewDetailDialogProps) {
  if (!review) return null;

  const product =
    typeof review.product === "object" ? review.product : null;
  const user = typeof review.user === "object" ? review.user : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-5 w-5 ${
                  i < review.rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground/30"
                }`}
              />
            ))}
            <Badge variant={review.isApproved ? "default" : "secondary"}>
              {review.isApproved ? "Approved" : "Pending"}
            </Badge>
            {review.isVerifiedPurchase && (
              <Badge variant="outline" className="text-green-600">
                Verified Purchase
              </Badge>
            )}
          </div>

          {product && (
            <div>
              <p className="text-sm text-muted-foreground">Product</p>
              <p className="font-medium">{product.name.en}</p>
            </div>
          )}

          {user && (
            <div>
              <p className="text-sm text-muted-foreground">Reviewer</p>
              <p className="font-medium">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          )}

          {review.title && (
            <div>
              <p className="text-sm text-muted-foreground">Title</p>
              <p className="font-medium">{review.title}</p>
            </div>
          )}

          {review.comment && (
            <div>
              <p className="text-sm text-muted-foreground">Comment</p>
              <p className="text-sm">{review.comment}</p>
            </div>
          )}

          {review.images.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Images</p>
              <div className="grid grid-cols-3 gap-2">
                {review.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt=""
                    className="rounded-md object-cover h-24 w-full"
                  />
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Posted on {formatDate(review.createdAt)}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
