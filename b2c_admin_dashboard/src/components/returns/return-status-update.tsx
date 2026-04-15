"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { returnsService } from "@/services/returns.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  VALID_RETURN_TRANSITIONS,
  RETURN_STATUS_LABELS,
} from "@/lib/constants";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ReturnStatusUpdateProps {
  returnId: string;
  currentStatus: string;
}

export function ReturnStatusUpdate({
  returnId,
  currentStatus,
}: ReturnStatusUpdateProps) {
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const queryClient = useQueryClient();

  const validTransitions = VALID_RETURN_TRANSITIONS[currentStatus] || [];

  const mutation = useMutation({
    mutationFn: () =>
      returnsService.updateReturnStatus(returnId, {
        status,
        note: note || undefined,
        refundAmount: refundAmount ? Number(refundAmount) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["return", returnId] });
      queryClient.invalidateQueries({ queryKey: ["returns"] });
      toast.success("Return status updated");
      setStatus("");
      setNote("");
      setRefundAmount("");
    },
    onError: () => toast.error("Failed to update return status"),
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
              {RETURN_STATUS_LABELS[s] || s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {(status === "refund_initiated" || status === "completed") && (
        <div className="space-y-1.5">
          <Label>Refund Amount (SAR)</Label>
          <Input
            type="number"
            step="0.01"
            value={refundAmount}
            onChange={(e) => setRefundAmount(e.target.value)}
            placeholder="Enter refund amount"
          />
        </div>
      )}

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
