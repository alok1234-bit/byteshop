import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrders } from "@/hooks/useBackend";
import type { Order, OrderStatus } from "@/types";
import { useAuth } from "@/utils/auth";
import { Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays, ChevronRight, Package, ShoppingBag } from "lucide-react";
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

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
] as const;

type FilterKey = (typeof FILTER_TABS)[number]["key"];

function sortNewest(orders: Order[]): Order[] {
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export default function OrdersPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const { data: orders, isLoading } = useOrders();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  if (!isLoggedIn) {
    return (
      <div
        className="max-w-xl mx-auto px-4 py-24 text-center"
        data-ocid="orders_page"
      >
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <Package className="w-10 h-10 text-primary" />
        </div>
        <h1 className="font-display font-bold text-2xl text-foreground mb-2">
          Your Orders
        </h1>
        <p className="text-muted-foreground mb-6">
          Sign in with Internet Identity to view your order history.
        </p>
        <Button
          onClick={() => navigate({ to: "/profile" })}
          className="font-display font-medium"
          data-ocid="orders.login_button"
        >
          Sign In
        </Button>
      </div>
    );
  }

  const sorted = sortNewest(orders ?? []);
  const filtered =
    activeFilter === "all"
      ? sorted
      : sorted.filter((o) => o.status === activeFilter);

  return (
    <div
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      data-ocid="orders_page"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            My Orders
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {sorted.length} order{sorted.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <ShoppingBag className="w-6 h-6 text-muted-foreground" />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-1 scrollbar-hide">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveFilter(tab.key)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-smooth ${
              activeFilter === tab.key
                ? "bg-primary text-primary-foreground shadow"
                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
            data-ocid={`orders.filter.${tab.key}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4" data-ocid="orders.loading_state">
          {["s1", "s2", "s3"].map((k) => (
            <Skeleton key={k} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24" data-ocid="orders.empty_state">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-5">
            <Package className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="font-display font-semibold text-xl text-foreground mb-2">
            {activeFilter === "all"
              ? "No orders yet"
              : `No ${activeFilter} orders`}
          </h2>
          <p className="text-muted-foreground mb-6">
            {activeFilter === "all"
              ? "Start shopping to see your orders here."
              : "Try a different filter to find your orders."}
          </p>
          {activeFilter === "all" && (
            <Button asChild data-ocid="orders.shop_now_button">
              <Link to="/products" search={{}}>
                Start Shopping
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order, i) => (
            <Card
              key={order.id}
              className="border-border bg-card hover:bg-card/80 transition-smooth group"
              data-ocid={`orders.item.${i + 1}`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  {/* Left: order info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-display font-semibold text-foreground text-sm">
                        Order #{order.id}
                      </span>
                      <Badge
                        className={`text-xs border ${
                          STATUS_COLORS[order.status]
                        }`}
                        variant="outline"
                      >
                        {STATUS_LABEL[order.status]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {new Date(order.createdAt).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
                      <span>
                        {order.items.length} item
                        {order.items.length !== 1 ? "s" : ""}
                      </span>
                      {order.trackingNumber && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
                          <span className="text-primary">
                            #{order.trackingNumber}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex gap-1.5 mt-2.5 flex-wrap">
                      {order.items.slice(0, 3).map((item) => (
                        <span
                          key={`${order.id}-${item.productId}`}
                          className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full truncate max-w-[120px]"
                        >
                          {item.productName}
                        </span>
                      ))}
                      {order.items.length > 3 && (
                        <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                          +{order.items.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: price + action */}
                  <div className="text-right shrink-0">
                    <p className="font-display font-bold text-foreground text-base">
                      ${order.totalAmount.toFixed(2)}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2.5 text-xs gap-1 group-hover:border-primary group-hover:text-primary transition-smooth"
                      asChild
                      data-ocid={`orders.view_button.${i + 1}`}
                    >
                      <Link to="/orders/$id" params={{ id: order.id }}>
                        View Details
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
