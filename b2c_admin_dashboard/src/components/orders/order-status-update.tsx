"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ordersService } from "@/services/orders.service";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  VALID_ORDER_TRANSITIONS,
  ORDER_STATUS_LABELS,
} from "@/lib/constants";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface OrderStatusUpdateProps {
  orderId: string;
  currentStatus: string;
}

export function OrderStatusUpdate({
  orderId,
  currentStatus,
}: OrderStatusUpdateProps) {
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const queryClient = useQueryClient();

  const validTransitions = VALID_ORDER_TRANSITIONS[currentStatus] || [];

  const mutation = useMutation({
    mutationFn: () =>
      ordersService.updateOrderStatus(orderId, {
        status,
        note: note || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated");
      setStatus("");
      setNote("");
    },
    onError: () => toast.error("Failed to update order status"),
  });

  if (validTransitions.length === 0) return null;

  return (
    <div className="space-y-3">
      <Label>Update Status</Label>
      <Select value={status} onValueChange={setStatus}>
        <SelectTrigger>
          <SelectValue placeholder="Select new status" />
        </SelectTrigger>
        <SelectContent>
          {validTransitions.map((s) => (
            <SelectItem key={s} value={s}>
              {ORDER_STATUS_LABELS[s] || s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Textarea
        placeholder="Add a note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
      />
      <Button
        onClick={() => mutation.mutate()}
        disabled={!status || mutation.isPending}
        className="w-full"
      >
        {mutation.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        Update Status
      </Button>
    </div>
  );
}
