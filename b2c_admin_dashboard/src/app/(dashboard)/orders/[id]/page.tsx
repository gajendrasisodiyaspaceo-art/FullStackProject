"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ordersService } from "@/services/orders.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline";
import { OrderStatusUpdate } from "@/components/orders/order-status-update";
import { OrderTrackingForm } from "@/components/orders/order-tracking-form";
import { DetailSkeleton } from "@/components/shared/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/constants";
import { Separator } from "@/components/ui/separator";

export default function OrderDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => ordersService.getOrderById(id),
    select: (res) => res.data.data,
  });

  if (isLoading) return <DetailSkeleton />;
  if (!order) return null;

  const user =
    typeof order.user === "object" ? order.user : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.orderNumber}`}
        backHref="/orders"
        actions={
          <StatusBadge
            status={order.status}
            colorMap={ORDER_STATUS_COLORS}
            labelMap={ORDER_STATUS_LABELS}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {item.productImage && (
                            <img
                              src={item.productImage}
                              alt=""
                              className="h-10 w-10 rounded object-cover"
                            />
                          )}
                          <div>
                            <p className="font-medium text-sm">
                              {item.productName.en}
                            </p>
                            {item.variantAttributes && (
                              <div className="flex gap-1 mt-0.5">
                                {Object.entries(item.variantAttributes).map(
                                  ([k, v]) => (
                                    <Badge
                                      key={k}
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {k}: {v}
                                    </Badge>
                                  )
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(item.totalPrice)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Separator className="my-4" />

              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
                    <span>-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{formatCurrency(order.shippingFee)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer & Shipping */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Customer</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                {user ? (
                  <>
                    <p className="font-medium">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-muted-foreground">{user.email}</p>
                  </>
                ) : (
                  <p className="text-muted-foreground">Guest order</p>
                )}
                <p className="text-muted-foreground">
                  Placed on {formatDate(order.createdAt)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Shipping Address</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p className="font-medium">
                  {order.shippingAddress.fullName}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.phone}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.addressLine1}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.city},{" "}
                  {order.shippingAddress.country}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Payment */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex gap-4">
                <div>
                  <p className="text-muted-foreground">Method</p>
                  <p className="font-medium">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod] ||
                      order.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <StatusBadge status={order.paymentStatus} />
                </div>
                {order.transactionId && (
                  <div>
                    <p className="text-muted-foreground">Transaction</p>
                    <p className="font-mono text-xs">{order.transactionId}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusTimeline history={order.statusHistory} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Update Status</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusUpdate
                orderId={order._id}
                currentStatus={order.status}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTrackingForm order={order} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
