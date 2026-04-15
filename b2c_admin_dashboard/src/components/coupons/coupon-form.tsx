"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { couponFormSchema, CouponFormValues } from "@/lib/validators";
import { Coupon } from "@/types/coupon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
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
import { Loader2 } from "lucide-react";

interface CouponFormProps {
  coupon?: Coupon;
  onSubmit: (values: CouponFormValues) => void;
  isSubmitting: boolean;
}

export function CouponForm({ coupon, onSubmit, isSubmitting }: CouponFormProps) {
  const { register, watch, setValue, handleSubmit, formState: { errors } } =
    useForm<CouponFormValues>({
      resolver: zodResolver(couponFormSchema),
      defaultValues: {
        code: coupon?.code || "",
        type: coupon?.type || "percentage",
        value: coupon?.value || 0,
        minOrderAmount: coupon?.minOrderAmount || 0,
        maxDiscount: coupon?.maxDiscount || undefined,
        usageLimit: coupon?.usageLimit || undefined,
        perUserLimit: coupon?.perUserLimit || 1,
        startDate: coupon?.startDate
          ? new Date(coupon.startDate).toISOString().split("T")[0]
          : "",
        endDate: coupon?.endDate
          ? new Date(coupon.endDate).toISOString().split("T")[0]
          : "",
        isActive: coupon?.isActive ?? true,
      },
    });

  const type = watch("type");

  return (
    <form onSubmit={handleSubmit((values) => {
      onSubmit({
        ...values,
        startDate: values.startDate.includes("T") ? values.startDate : `${values.startDate}T00:00:00.000Z`,
        endDate: values.endDate.includes("T") ? values.endDate : `${values.endDate}T00:00:00.000Z`,
      });
    })} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Coupon Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="code">
                Code <span className="text-destructive">*</span>
              </Label>
              <Input
                id="code"
                {...register("code")}
                className="uppercase"
                placeholder="e.g., SUMMER20"
              />
              {errors.code && (
                <p className="text-xs text-destructive">{errors.code.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={type}
                onValueChange={(v) =>
                  setValue("type", v as "percentage" | "fixed" | "free_shipping")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                  <SelectItem value="free_shipping">Free Shipping</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {type !== "free_shipping" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="value">
                  Value {type === "percentage" ? "(%)" : "(SAR)"}
                </Label>
                <Input
                  id="value"
                  type="number"
                  step={type === "percentage" ? "1" : "0.01"}
                  {...register("value")}
                />
                {errors.value && (
                  <p className="text-xs text-destructive">
                    {errors.value.message}
                  </p>
                )}
              </div>
              {type === "percentage" && (
                <div className="space-y-1.5">
                  <Label htmlFor="maxDiscount">Max Discount (SAR)</Label>
                  <Input
                    id="maxDiscount"
                    type="number"
                    step="0.01"
                    {...register("maxDiscount")}
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="minOrderAmount">Min Order Amount (SAR)</Label>
              <Input
                id="minOrderAmount"
                type="number"
                step="0.01"
                {...register("minOrderAmount")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="perUserLimit">Per User Limit</Label>
              <Input
                id="perUserLimit"
                type="number"
                {...register("perUserLimit")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="usageLimit">Total Usage Limit</Label>
              <Input
                id="usageLimit"
                type="number"
                {...register("usageLimit")}
                placeholder="Unlimited"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">
                Start Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="startDate"
                type="date"
                {...register("startDate")}
              />
              {errors.startDate && (
                <p className="text-xs text-destructive">
                  {errors.startDate.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">
                End Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="endDate"
                type="date"
                {...register("endDate")}
              />
              {errors.endDate && (
                <p className="text-xs text-destructive">
                  {errors.endDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="coupon-active"
              checked={watch("isActive")}
              onCheckedChange={(v) => setValue("isActive", v)}
            />
            <Label htmlFor="coupon-active">Active</Label>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {coupon ? "Update Coupon" : "Create Coupon"}
        </Button>
      </div>
    </form>
  );
}
