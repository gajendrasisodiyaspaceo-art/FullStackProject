"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { returnsService } from "@/services/returns.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { ReturnStatusUpdate } from "@/components/returns/return-status-update";
import { DetailSkeleton } from "@/components/shared/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import {
  RETURN_STATUS_COLORS,
  RETURN_STATUS_LABELS,
  RETURN_REASON_LABELS,
} from "@/lib/constants";

export default function ReturnDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: returnReq, isLoading } = useQuery({
    queryKey: ["return", id],
    queryFn: () => returnsService.getReturnById(id),
    select: (res) => res.data.data,
  });

  if (isLoading) return <DetailSkeleton />;
  if (!returnReq) return null;

  const order =
    typeof returnReq.order === "object" ? returnReq.order : null;
  const user =
    typeof returnReq.user === "object" ? returnReq.user : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Return ${returnReq.returnNumber}`}
        backHref="/returns"
        actions={
          <StatusBadge
            status={returnReq.status}
            colorMap={RETURN_STATUS_COLORS}
            labelMap={RETURN_STATUS_LABELS}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Return Info */}
          <Card>
            <CardHeader>
              <CardTitle>Return Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Order</p>
                  <p className="font-medium">
                    {order ? order.orderNumber : returnReq.order as string}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">
                    {user
                      ? `${user.firstName} ${user.lastName}`
                      : (returnReq.user as string)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="text-sm">{formatDate(returnReq.createdAt)}</p>
                </div>
                {returnReq.refundAmount && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Refund Amount
                    </p>
                    <p className="font-medium">
                      {formatCurrency(returnReq.refundAmount)}
                    </p>
                  </div>
                )}
                {returnReq.refundMethod && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Refund Method
                    </p>
                    <p className="text-sm capitalize">
                      {returnReq.refundMethod.replace(/_/g, " ")}
                    </p>
                  </div>
                )}
              </div>

              {returnReq.customerNotes && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    Customer Notes
                  </p>
                  <p className="text-sm">{returnReq.customerNotes}</p>
                </div>
              )}
              {returnReq.adminNotes && (
                <div>
                  <p className="text-sm text-muted-foreground">Admin Notes</p>
                  <p className="text-sm">{returnReq.adminNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {returnReq.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted rounded-md"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        Item #{item.orderItem}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {item.quantity}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline">
                      {RETURN_REASON_LABELS[item.reason] || item.reason}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {returnReq.statusHistory.map((entry, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-3 h-3 rounded-full shrink-0 mt-1.5 ${
                          index === returnReq.statusHistory.length - 1
                            ? "bg-primary"
                            : "bg-muted-foreground/30"
                        }`}
                      />
                      {index < returnReq.statusHistory.length - 1 && (
                        <div className="w-px h-full bg-muted-foreground/20 min-h-[24px]" />
                      )}
                    </div>
                    <div className="pb-3">
                      <p className="text-sm font-medium">
                        {RETURN_STATUS_LABELS[entry.status] || entry.status}
                      </p>
                      {entry.note && (
                        <p className="text-xs text-muted-foreground">
                          {entry.note}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Update Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ReturnStatusUpdate
                returnId={returnReq._id}
                currentStatus={returnReq.status}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
