"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trackingFormSchema, TrackingFormValues } from "@/lib/validators";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ordersService } from "@/services/orders.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Order } from "@/types/order";

interface OrderTrackingFormProps {
  order: Order;
}

export function OrderTrackingForm({ order }: OrderTrackingFormProps) {
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors } } =
    useForm<TrackingFormValues>({
      resolver: zodResolver(trackingFormSchema),
      defaultValues: {
        trackingNumber: order.trackingNumber || "",
        courierName: order.courierName || "",
        courierTrackingUrl: order.courierTrackingUrl || "",
        estimatedDelivery: order.estimatedDelivery
          ? new Date(order.estimatedDelivery).toISOString().split("T")[0]
          : "",
      },
    });

  const mutation = useMutation({
    mutationFn: (values: TrackingFormValues) =>
      ordersService.addTracking(order._id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", order._id] });
      toast.success("Tracking info updated");
    },
    onError: () => toast.error("Failed to update tracking info"),
  });

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="space-y-3"
    >
      <div className="space-y-1.5">
        <Label htmlFor="trackingNumber">Tracking Number</Label>
        <Input id="trackingNumber" {...register("trackingNumber")} />
        {errors.trackingNumber && (
          <p className="text-xs text-destructive">
            {errors.trackingNumber.message}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="courierName">Courier Name</Label>
        <Input id="courierName" {...register("courierName")} />
        {errors.courierName && (
          <p className="text-xs text-destructive">
            {errors.courierName.message}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="courierTrackingUrl">Tracking URL</Label>
        <Input
          id="courierTrackingUrl"
          {...register("courierTrackingUrl")}
          placeholder="https://..."
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="estimatedDelivery">Estimated Delivery</Label>
        <Input
          id="estimatedDelivery"
          type="date"
          {...register("estimatedDelivery")}
        />
      </div>
      <Button
        type="submit"
        className="w-full"
        disabled={mutation.isPending}
      >
        {mutation.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        Save Tracking Info
      </Button>
    </form>
  );
}
