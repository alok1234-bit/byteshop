import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAdminGetAllOrders,
  useAdminUpdateOrderStatus,
  useGetInvoiceByOrderId,
} from "@/hooks/useBackend";
import type { Order, OrderStatus } from "@/types";
import { formatPrincipal } from "@/utils/auth";
import { generateInvoicePdf } from "@/utils/invoicePdf";
import { FileDown, Loader2, Package, Search } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-muted text-muted-foreground border-border",
  processing: "bg-primary/15 text-primary border-primary/30",
  shipped: "bg-primary/20 text-primary border-primary/30",
  delivered: "bg-primary/25 text-primary border-primary/30",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
};

interface OrderRowProps {
  order: Order;
  index: number;
  onStatusChange: (id: string, status: OrderStatus) => void;
  onTrackingChange: (id: string, tracking: string) => void;
}

function InvoiceDownloadButton({
  orderId,
  index,
}: {
  orderId: string;
  index: number;
}) {
  const [fetch, setFetch] = useState(false);
  const [requested, setRequested] = useState(false);
  const { data: invoice, isFetching } = useGetInvoiceByOrderId(
    fetch ? orderId : "",
  );

  // Use an effect to trigger the download — never call side effects during render
  useEffect(() => {
    if (requested && invoice) {
      generateInvoicePdf(invoice);
      setRequested(false);
      setFetch(false);
    }
  }, [requested, invoice]);

  return (
    <button
      type="button"
      onClick={() => {
        setFetch(true);
        setRequested(true);
      }}
      disabled={isFetching && fetch}
      className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-muted/60 text-muted-foreground hover:bg-primary/10 hover:text-primary border border-border hover:border-primary/30 transition-smooth disabled:opacity-50"
      data-ocid={`admin_orders.invoice_button.${index + 1}`}
      aria-label="Download invoice"
    >
      {isFetching && fetch ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : (
        <FileDown className="w-3 h-3" />
      )}
      Invoice
    </button>
  );
}

const OrderRow = memo(function OrderRow({
  order,
  index,
  onStatusChange,
  onTrackingChange,
}: OrderRowProps) {
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  return (
    <TableRow
      className="border-border hover:bg-muted/20 align-top"
      data-ocid={`admin_orders.item.${index + 1}`}
    >
      <TableCell className="pl-5 py-4">
        <p className="font-mono text-xs text-foreground">
          #{order.id.slice(0, 8)}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {new Date(order.createdAt).toLocaleDateString()}
        </p>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <p className="font-mono text-xs text-muted-foreground">
          {formatPrincipal(order.userId, 14)}
        </p>
      </TableCell>
      <TableCell className="text-center">
        <span className="text-sm">{order.items.length}</span>
      </TableCell>
      <TableCell className="text-right font-mono text-sm">
        ₹{order.totalAmount.toFixed(2)}
      </TableCell>
      <TableCell className="min-w-[160px]">
        <Select
          value={order.status}
          onValueChange={(v) => onStatusChange(order.id, v as OrderStatus)}
        >
          <SelectTrigger
            className="h-8 text-xs bg-muted/30 border-border w-full"
            data-ocid={`admin_orders.status_select.${index + 1}`}
          >
            <Badge
              className={`text-[10px] border ${STATUS_BADGE[order.status]} pointer-events-none`}
            >
              {order.status}
            </Badge>
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s} className="text-xs">
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell className="min-w-[90px] py-4">
        <InvoiceDownloadButton orderId={order.id} index={index} />
      </TableCell>
      <TableCell className="pr-5 min-w-[140px]">
        <Input
          placeholder="Tracking #"
          value={tracking}
          className="h-8 text-xs bg-muted/30 border-border"
          onChange={(e) => setTracking(e.target.value)}
          onBlur={() => {
            if (tracking !== (order.trackingNumber ?? ""))
              onTrackingChange(order.id, tracking);
          }}
          data-ocid={`admin_orders.tracking_input.${index + 1}`}
        />
      </TableCell>
    </TableRow>
  );
});

export default function AdminOrders() {
  const { data: orders, isLoading } = useAdminGetAllOrders();
  const updateOrderStatus = useAdminUpdateOrderStatus();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

  const filtered = useMemo(
    () =>
      (orders ?? []).filter((o) => {
        const matchStatus = statusFilter === "all" || o.status === statusFilter;
        const matchSearch =
          !search ||
          o.id.toLowerCase().includes(search.toLowerCase()) ||
          o.userId.toLowerCase().includes(search.toLowerCase());
        return matchStatus && matchSearch;
      }),
    [orders, statusFilter, search],
  );

  const handleStatusChange = useCallback(
    (id: string, status: OrderStatus) => {
      updateOrderStatus.mutate(
        { id, status },
        {
          onSuccess: () =>
            toast.success(`Order #${id.slice(0, 8)} → ${status}`),
          onError: () =>
            toast.error(`Failed to update order #${id.slice(0, 8)}`),
        },
      );
    },
    [updateOrderStatus],
  );

  const handleTrackingChange = useCallback(
    (id: string, tracking: string) => {
      updateOrderStatus.mutate(
        {
          id,
          status: orders?.find((o) => o.id === id)?.status ?? "pending",
          trackingNumber: tracking,
        },
        {
          onSuccess: () =>
            toast.success(`Tracking updated for #${id.slice(0, 8)}`),
          onError: () =>
            toast.error(`Failed to update tracking for #${id.slice(0, 8)}`),
        },
      );
    },
    [updateOrderStatus, orders],
  );

  return (
    <AdminLayout title="Orders">
      <div className="px-4 sm:px-6 lg:px-8 py-6" data-ocid="admin_orders_page">
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search by order ID or customer…"
              className="pl-9 bg-muted/40 border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-ocid="admin_orders.search_input"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as OrderStatus | "all")}
          >
            <SelectTrigger
              className="w-44 bg-muted/40 border-border text-sm"
              data-ocid="admin_orders.status_filter"
            >
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-xl border border-border overflow-hidden bg-card">
          {isLoading ? (
            <div
              className="p-5 space-y-3"
              data-ocid="admin_orders.loading_state"
            >
              {["a", "b", "c", "d", "e"].map((k) => (
                <Skeleton key={k} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center py-20 text-muted-foreground"
              data-ocid="admin_orders.empty_state"
            >
              <Package className="w-12 h-12 mb-3 opacity-40" />
              <p className="font-medium">No orders found</p>
              <p className="text-xs mt-1">
                {search || statusFilter !== "all"
                  ? "Try different filters"
                  : "Orders will appear here"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border bg-muted/30 hover:bg-muted/30">
                  <TableHead className="pl-5 text-xs font-semibold text-muted-foreground py-3">
                    Order
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">
                    Customer
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-center">
                    Items
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right">
                    Total
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Invoice
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground pr-5">
                    Tracking
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((order, i) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    index={i}
                    onStatusChange={handleStatusChange}
                    onTrackingChange={handleTrackingChange}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        {!isLoading && (
          <p className="text-xs text-muted-foreground mt-3">
            {filtered.length} order{filtered.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>
    </AdminLayout>
  );
}
