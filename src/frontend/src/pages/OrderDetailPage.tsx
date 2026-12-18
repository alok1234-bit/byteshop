import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetInvoiceByOrderId, useOrderById } from "@/hooks/useBackend";
import type { OrderStatus } from "@/types";
import { generateInvoicePdf } from "@/utils/invoicePdf";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  FileDown,
  Loader2,
  MapPin,
  Package,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";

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

// Timeline steps (for non-cancelled orders)
// Timeline steps (for non-cancelled orders)
const TIMELINE_STEPS: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "Ordered" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const STATUS_ORDER: Partial<Record<OrderStatus, number>> = {
  pending: 0,
  processing: 1,
  shipped: 2,
  delivered: 3,
};

function StatusTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 text-destructive">
        <Circle className="w-5 h-5" />
        <span className="text-sm font-medium">
          Order {STATUS_LABEL[status]}
        </span>
      </div>
    );
  }

  const currentIdx = STATUS_ORDER[status] ?? 0;

  return (
    <div className="relative overflow-x-auto">
      <div className="flex items-center gap-0 min-w-max mx-auto">
        {TIMELINE_STEPS.map((step, idx) => {
          const isCompleted = idx <= currentIdx;
          const isActive = idx === currentIdx;
          return (
            <div
              key={step.key}
              className="flex items-center"
              data-ocid={`order_detail.timeline_step.${idx + 1}`}
            >
              {/* Step node */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-smooth ${
                    isCompleted
                      ? isActive
                        ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                        : "bg-primary/80 text-primary-foreground"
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
                <span
                  className={`mt-2 text-xs font-medium whitespace-nowrap ${
                    isActive
                      ? "text-primary"
                      : isCompleted
                        ? "text-foreground"
                        : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {/* Connector line */}
              {idx < TIMELINE_STEPS.length - 1 && (
                <div
                  className={`h-0.5 w-12 sm:w-16 mx-1 mb-5 rounded-full transition-smooth ${
                    idx < currentIdx ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams({ from: "/orders/$id" });
  const { data: order, isLoading } = useOrderById(id);
  const [fetchInvoice, setFetchInvoice] = useState(false);
  const [invoiceRequested, setInvoiceRequested] = useState(false);
  const { data: invoice, isFetching: invoiceFetching } = useGetInvoiceByOrderId(
    fetchInvoice ? id : "",
  );

  // Download invoice when it arrives after user clicked the button
  useEffect(() => {
    if (invoiceRequested && invoice) {
      generateInvoicePdf(invoice);
      setInvoiceRequested(false);
      setFetchInvoice(false);
    }
  }, [invoice, invoiceRequested]);

  function handleDownloadInvoice() {
    setFetchInvoice(true);
    setInvoiceRequested(true);
  }

  if (isLoading) {
    return (
      <div
        className="max-w-3xl mx-auto px-4 py-8 space-y-4"
        data-ocid="order_detail.loading_state"
      >
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div
        className="max-w-xl mx-auto px-4 py-24 text-center"
        data-ocid="order_detail.error_state"
      >
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-5">
          <Package className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="font-display font-semibold text-xl text-foreground mb-2">
          Order not found
        </h2>
        <p className="text-muted-foreground mb-6">
          We couldn&apos;t find order #{id}. It may have been removed.
        </p>
        <Button asChild data-ocid="order_detail.back_button">
          <Link to="/orders">Back to Orders</Link>
        </Button>
      </div>
    );
  }

  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return (
    <div
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      data-ocid="order_detail_page"
    >
      {/* Back link */}
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        data-ocid="order_detail.back_link"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Orders
      </Link>

      {/* Order header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Order #{order.id}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Badge
            className={`text-sm border px-3 py-1 capitalize ${
              STATUS_COLORS[order.status]
            }`}
            variant="outline"
            data-ocid="order_detail.status_badge"
          >
            {STATUS_LABEL[order.status]}
          </Badge>
          {order.status !== "pending" && (
            <button
              type="button"
              onClick={handleDownloadInvoice}
              disabled={invoiceFetching && fetchInvoice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#E5E5E5] text-[#111111] hover:bg-white transition-smooth disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
              data-ocid="order_detail.download_invoice_button"
            >
              {invoiceFetching && fetchInvoice ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Fetching&hellip;
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  Invoice
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Status timeline */}
      <Card className="border-border mb-6" data-ocid="order_detail.timeline">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-display font-semibold text-foreground flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" />
            Order Status
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2 pb-5 flex justify-center">
          <StatusTimeline status={order.status} />
        </CardContent>
      </Card>

      {/* Tracking number */}
      <Card className="border-border mb-6" data-ocid="order_detail.tracking">
        <CardContent className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">
                Tracking Number
              </p>
              {order.trackingNumber ? (
                <p
                  className="font-mono font-semibold text-foreground text-sm"
                  data-ocid="order_detail.tracking_number"
                >
                  {order.trackingNumber}
                </p>
              ) : (
                <p
                  className="text-sm text-muted-foreground italic"
                  data-ocid="order_detail.tracking_unavailable"
                >
                  Not yet available
                </p>
              )}
            </div>
          </div>
          {order.estimatedDelivery && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground mb-0.5">
                Est. Delivery
              </p>
              <p className="text-sm font-medium text-primary">
                {new Date(order.estimatedDelivery).toLocaleDateString(
                  undefined,
                  { month: "short", day: "numeric" },
                )}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order items */}
      <Card className="border-border mb-6" data-ocid="order_detail.items">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display font-semibold text-foreground">
            Order Items
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {order.items.map((item, idx) => (
              <div
                key={`${order.id}-${item.productId}`}
                className="flex items-center gap-4 px-5 py-4"
                data-ocid={`order_detail.item.${idx + 1}`}
              >
                {/* Product image */}
                <div className="w-14 h-14 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0 overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                {/* Name + qty */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground text-sm truncate">
                    {item.productName}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Qty: {item.quantity} &times; ₹{item.price.toFixed(2)}
                  </p>
                </div>
                {/* Subtotal */}
                <p className="font-display font-semibold text-foreground text-sm shrink-0">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bottom row: Shipping address + Order totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Shipping address */}
        <Card
          className="border-border"
          data-ocid="order_detail.shipping_address"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-display font-semibold text-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Shipping Address
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-1 pb-4">
            <div className="text-sm text-muted-foreground space-y-0.5">
              <p className="text-foreground font-medium">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && (
                <p>{order.shippingAddress.addressLine2}</p>
              )}
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="pt-1 text-foreground">
                {order.shippingAddress.phone}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Order totals */}
        <Card className="border-border" data-ocid="order_detail.totals">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-display font-semibold text-foreground">
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-1 pb-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-emerald-400 font-medium">FREE</span>
            </div>
            {order.discountAmount && order.discountAmount > 0 && (
              <div
                className="flex justify-between text-sm"
                data-ocid="order_detail.discount_row"
              >
                <span className="text-emerald-400">
                  Discount{order.couponCode ? ` (${order.couponCode})` : ""}
                </span>
                <span className="text-emerald-400">
                  -₹{order.discountAmount.toFixed(2)}
                </span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-display font-bold">
              <span className="text-foreground">Total</span>
              <span className="text-foreground">
                ₹{order.totalAmount.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              Paid via {order.paymentMethod} &middot;{" "}
              <span
                className={`${
                  order.paymentStatus === "paid"
                    ? "text-emerald-400"
                    : order.paymentStatus === "failed"
                      ? "text-destructive"
                      : "text-yellow-400"
                }`}
              >
                {order.paymentStatus}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
