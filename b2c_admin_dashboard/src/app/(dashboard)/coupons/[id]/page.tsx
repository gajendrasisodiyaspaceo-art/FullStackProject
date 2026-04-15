"use client";

import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { couponsService } from "@/services/coupons.service";
import { PageHeader } from "@/components/shared/page-header";
import { CouponForm } from "@/components/coupons/coupon-form";
import { CouponFormValues } from "@/lib/validators";
import { DetailSkeleton } from "@/components/shared/loading-skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useState } from "react";

export default function EditCouponPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: coupon, isLoading } = useQuery({
    queryKey: ["coupon", id],
    queryFn: () => couponsService.getCouponById(id),
    select: (res) => res.data.data,
  });

  const updateMutation = useMutation({
    mutationFn: (values: CouponFormValues) =>
      couponsService.updateCoupon(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      queryClient.invalidateQueries({ queryKey: ["coupon", id] });
      toast.success("Coupon updated");
    },
    onError: () => toast.error("Failed to update coupon"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => couponsService.deleteCoupon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Coupon deleted");
      router.push("/coupons");
    },
    onError: () => toast.error("Failed to delete coupon"),
  });

  if (isLoading) return <DetailSkeleton />;
  if (!coupon) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit: ${coupon.code}`}
        backHref="/coupons"
        actions={
          <Button
            variant="destructive"
            size="icon"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        }
      />

      <CouponForm
        coupon={coupon}
        onSubmit={(values) => updateMutation.mutate(values)}
        isSubmitting={updateMutation.isPending}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Coupon"
        description="Are you sure you want to delete this coupon?"
        confirmText="Delete"
        variant="destructive"
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
