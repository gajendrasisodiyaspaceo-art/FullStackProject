"use client";

import { OrderStatusEntry } from "@/types/order";
import { formatDateTime } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface OrderStatusTimelineProps {
  history: OrderStatusEntry[];
}

export function OrderStatusTimeline({ history }: OrderStatusTimelineProps) {
  return (
    <div className="space-y-0">
      {history.map((entry, index) => (
        <div key={index} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "w-3 h-3 rounded-full shrink-0 mt-1.5",
                index === history.length - 1
                  ? "bg-primary"
                  : "bg-muted-foreground/30"
              )}
            />
            {index < history.length - 1 && (
              <div className="w-px h-full bg-muted-foreground/20 min-h-[32px]" />
            )}
          </div>
          <div className="pb-4">
            <p className="text-sm font-medium">
              {ORDER_STATUS_LABELS[entry.status] || entry.status}
            </p>
            {entry.note && (
              <p className="text-xs text-muted-foreground">{entry.note}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {formatDateTime(entry.createdAt)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
