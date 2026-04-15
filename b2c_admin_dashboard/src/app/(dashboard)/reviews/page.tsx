"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { reviewsService } from "@/services/reviews.service";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { getReviewsColumns } from "@/components/reviews/reviews-table";
import { ReviewDetailDialog } from "@/components/reviews/review-detail-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Review } from "@/types/review";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function ReviewsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", page, approvalFilter],
    queryFn: () =>
      reviewsService.getReviews({
        page,
        limit: 20,
        isApproved: approvalFilter !== "all" ? approvalFilter : undefined,
      }),
    select: (res) => res.data,
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => reviewsService.approveReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review approved");
    },
    onError: () => toast.error("Failed to approve review"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reviewsService.deleteReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      setDeleteId(null);
      toast.success("Review deleted");
    },
    onError: () => toast.error("Failed to delete review"),
  });

  const columns = getReviewsColumns({
    onApprove: (id) => approveMutation.mutate(id),
    onDelete: (id) => setDeleteId(id),
    onViewDetail: (review) => setSelectedReview(review),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Reviews" description="Moderate product reviews" />

      <div className="flex gap-3">
        <Select
          value={approvalFilter}
          onValueChange={(v) => {
            setApprovalFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reviews</SelectItem>
            <SelectItem value="true">Approved</SelectItem>
            <SelectItem value="false">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        pagination={data?.pagination}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No reviews found."
      />

      <ReviewDetailDialog
        review={selectedReview}
        open={!!selectedReview}
        onOpenChange={() => setSelectedReview(null)}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Delete Review"
        description="Are you sure you want to delete this review?"
        confirmText="Delete"
        variant="destructive"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
      />
    </div>
  );
}
