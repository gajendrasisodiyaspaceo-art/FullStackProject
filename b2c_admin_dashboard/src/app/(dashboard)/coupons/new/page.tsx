"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { couponsService } from "@/services/coupons.service";
import { PageHeader } from "@/components/shared/page-header";
import { CouponForm } from "@/components/coupons/coupon-form";
import { CouponFormValues } from "@/lib/validators";
import { toast } from "sonner";

export default function NewCouponPage() {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (values: CouponFormValues) =>
      couponsService.createCoupon(values),
    onSuccess: () => {
      toast.success("Coupon created successfully");
      router.push("/coupons");
    },
    onError: () => toast.error("Failed to create coupon"),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="New Coupon" backHref="/coupons" />
      <CouponForm
        onSubmit={(values) => mutation.mutate(values)}
        isSubmitting={mutation.isPending}
      />
    </div>
  );
}
