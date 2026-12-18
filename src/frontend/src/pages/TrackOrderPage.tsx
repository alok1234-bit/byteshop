import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrders } from "@/hooks/useBackend";
import type { Order, OrderStatus } from "@/types";
import { useAuth } from "@/utils/auth";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { useState } from "react";

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  processing: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  shipped: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  delivered: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  cancelled: "bg-destructive/15 text-destructive border-destructive/30",
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const TIMELINE_STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  {
    key: "pending",
    label: "Order Placed",
    desc: "Your order has been received",
  },
  {
    key: "processing",
    label: "Processing",
    desc: "We're preparing your items",
  },
  { key: "shipped", label: "Shipped", desc: "Order handed to courier" },
  {
    key: "delivered",
    label: "Delivered",
    desc: "Package delivered successfully",
  },
];

const STATUS_ORDER: Partial<Record<OrderStatus, number>> = {
  pending: 0,
  processing: 1,
  shipped: 2,
  delivered: 3,
};

function TrackingTimeline({ order }: { order: Order }) {
  const isCancelled = order.status === "cancelled";
  const currentIdx = isCancelled ? -1 : (STATUS_ORDER[order.status] ?? 0);

  if (isCancelled) {
    return (
      <div
        className="flex items-center gap-3 p-4 bg-destructive/10 rounded-xl border border-destructive/20"
        data-ocid="track_order.cancelled_banner"
      >
        <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
        <p className="text-sm text-destructive font-medium">
          This order has been {order.status}.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-0" data-ocid="track_order.timeline">
      {TIMELINE_STEPS.map((step, idx) => {
        const isCompleted = idx <= currentIdx;
        const isActive = idx === currentIdx;
        const isLast = idx === TIMELINE_STEPS.length - 1;

        return (
          <div
            key={step.key}
            className="flex gap-4"
            data-ocid={`track_order.timeline_step.${idx + 1}`}
          >
            {/* Node + line */}
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-smooth ${
                  isActive
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                    : isCompleted
                      ? "bg-primary/70 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {isCompleted && !isActive ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isActive ? (
                  <Clock className="w-4 h-4 animate-pulse" />
                ) : (
                  <Circle className="w-4 h-4" />
                )}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 flex-1 min-h-[2rem] my-1 rounded-full ${
                    idx < currentIdx ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
            {/* Label */}
            <div className="pb-4">
              <p
                className={`text-sm font-semibold ${
                  isActive
                    ? "text-primary"
                    : isCompleted
                      ? "text-foreground"
                      : "text-muted-foreground"
                }`}
              >
                {step.label}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {step.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function TrackOrderPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const [orderId, setOrderId] = useState("");
  const [submitted, setSubmitted] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderId.trim();
    if (trimmed) setSubmitted(trimmed);
  };

  // Find the order in the user's own orders list
  const foundOrder = submitted
    ? (orders ?? []).find(
        (o) =>
          o.id.toLowerCase() === submitted.toLowerCase() ||
          (o.trackingNumber &&
            o.trackingNumber.toLowerCase() === submitted.toLowerCase()),
      )
    : undefined;

  const isSearching = ordersLoading && !!submitted;
  const notFound = submitted && !ordersLoading && !foundOrder;

  return (
    <div
      className="max-w-2xl mx-auto px-4 sm:px-6 py-10"
      data-ocid="track_order_page"
    >
      {/* Page header */}
      <div className="mb-8">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
          <Truck className="w-6 h-6 text-primary" />
        </div>
        <h1 className="font-display font-bold text-2xl text-foreground mb-1">
          Track Your Order
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your order ID or tracking number to check delivery status.
        </p>
      </div>

      {/* Auth gate */}
      {!isLoggedIn ? (
        <Card className="border-border" data-ocid="track_order.auth_prompt">
          <CardContent className="p-6 text-center">
            <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-4">
              Sign in to track your orders.
            </p>
            <Button
              onClick={() => navigate({ to: "/profile" })}
              data-ocid="track_order.login_button"
            >
              Sign In
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Search form */}
          <Card className="border-border mb-6">
            <CardContent className="p-5">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="order-id-input"
                    className="text-sm font-medium text-foreground"
                  >
                    Order ID or Tracking Number
                  </Label>
                  <Input
                    id="order-id-input"
                    placeholder="e.g. ORD-2024-001 or TRK123456"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="bg-background border-input"
                    data-ocid="track_order.order_id_input"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={!orderId.trim()}
                  className="w-full font-display font-medium gap-2"
                  data-ocid="track_order.submit_button"
                >
                  <Search className="w-4 h-4" />
                  Track Order
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Loading */}
          {isSearching && (
            <div className="space-y-3" data-ocid="track_order.loading_state">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          )}

          {/* Not found */}
          {notFound && (
            <Card
              className="border-destructive/30 bg-destructive/5"
              data-ocid="track_order.error_state"
            >
              <CardContent className="p-5 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-foreground text-sm">
                    Order not found
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    No order matching{" "}
                    <span className="font-mono text-foreground">
                      &quot;{submitted}&quot;
                    </span>{" "}
                    was found in your account.
                  </p>
                  <Link
                    to="/orders"
                    className="text-sm text-primary hover:underline mt-2 inline-block"
                    data-ocid="track_order.view_all_orders_link"
                  >
                    View all your orders →
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Found result */}
          {foundOrder && !isSearching && (
            <div className="space-y-4" data-ocid="track_order.result_panel">
              {/* Order summary header */}
              <Card className="border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-display font-bold text-base text-foreground">
                      Order #{foundOrder.id}
                    </CardTitle>
                    <Badge
                      className={`text-xs border px-3 py-1 capitalize ${
                        STATUS_COLORS[foundOrder.status]
                      }`}
                      variant="outline"
                      data-ocid="track_order.status_badge"
                    >
                      {STATUS_LABEL[foundOrder.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Placed on{" "}
                    {new Date(foundOrder.createdAt).toLocaleDateString(
                      undefined,
                      { year: "numeric", month: "long", day: "numeric" },
                    )}
                  </p>
                </CardHeader>
                <CardContent className="pt-0 pb-4">
                  {/* Tracking number row */}
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border mb-4">
                    <Package className="w-4 h-4 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">
                        Tracking Number
                      </p>
                      <p
                        className="text-sm font-mono font-semibold text-foreground"
                        data-ocid="track_order.tracking_number"
                      >
                        {foundOrder.trackingNumber ?? (
                          <span className="italic font-sans font-normal text-muted-foreground">
                            Not yet available
                          </span>
                        )}
                      </p>
                    </div>
                    {foundOrder.estimatedDelivery && (
                      <div className="text-right shrink-0">
                        <p className="text-xs text-muted-foreground">
                          Est. Delivery
                        </p>
                        <p className="text-sm font-medium text-primary">
                          {new Date(
                            foundOrder.estimatedDelivery,
                          ).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Delivery address */}
                  <div className="flex items-start gap-2.5 text-sm mb-4">
                    <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <div className="text-muted-foreground">
                      <p className="text-foreground font-medium">
                        {foundOrder.shippingAddress.fullName}
                      </p>
                      <p>{foundOrder.shippingAddress.addressLine1}</p>
                      <p>
                        {foundOrder.shippingAddress.city},{" "}
                        {foundOrder.shippingAddress.state}{" "}
                        {foundOrder.shippingAddress.postalCode}
                      </p>
                    </div>
                  </div>

                  <Separator className="mb-4" />

                  {/* Tracking timeline (vertical) */}
                  <TrackingTimeline order={foundOrder} />
                </CardContent>
              </Card>

              {/* Items preview */}
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-display font-semibold text-foreground">
                    {foundOrder.items.length} Item
                    {foundOrder.items.length !== 1 ? "s" : ""} in this order
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 pb-4 space-y-3">
                  {foundOrder.items.slice(0, 3).map((item, idx) => (
                    <div
                      key={`${foundOrder.id}-${item.productId}`}
                      className="flex items-center justify-between gap-3 text-sm"
                      data-ocid={`track_order.item.${idx + 1}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-md bg-muted border border-border flex items-center justify-center shrink-0">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.productName}
                              className="w-full h-full object-cover rounded-md"
                            />
                          ) : (
                            <Package className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                        <span className="text-foreground truncate">
                          {item.productName}
                        </span>
                      </div>
                      <span className="text-muted-foreground shrink-0">
                        ×{item.quantity}
                      </span>
                    </div>
                  ))}
                  {foundOrder.items.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      +{foundOrder.items.length - 3} more item(s)
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* View full detail link */}
              <Button
                variant="outline"
                className="w-full"
                asChild
                data-ocid="track_order.view_detail_button"
              >
                <Link to="/orders/$id" params={{ id: foundOrder.id }}>
                  View Full Order Details
                </Link>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
