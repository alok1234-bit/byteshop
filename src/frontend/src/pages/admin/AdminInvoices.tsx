import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetAllInvoices } from "@/hooks/useBackend";
import type { Invoice } from "@/types";
import { generateInvoicePdf } from "@/utils/invoicePdf";
import { Download, FileText, Search } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

function formatCurrency(paise: bigint): string {
  return `₹${(Number(paise) / 100).toFixed(2)}`;
}

function formatDate(ns: bigint): string {
  return new Date(Number(ns) / 1_000_000).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface InvoiceRowProps {
  invoice: Invoice;
  index: number;
}

const InvoiceRow = memo(function InvoiceRow({
  invoice,
  index,
}: InvoiceRowProps) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      generateInvoicePdf(invoice);
      toast.success(`Invoice ${invoice.invoiceNumber} downloaded`);
    } catch {
      toast.error("Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <TableRow
      className="border-border hover:bg-muted/20"
      data-ocid={`admin_invoices.item.${index + 1}`}
    >
      <TableCell className="pl-5 py-3">
        <div className="flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="font-mono text-xs text-foreground">
            {invoice.invoiceNumber}
          </span>
        </div>
      </TableCell>
      <TableCell className="py-3">
        <span className="font-mono text-xs text-muted-foreground">
          #{invoice.orderId.slice(0, 10)}
        </span>
      </TableCell>
      <TableCell className="py-3">
        <span className="text-sm text-foreground">
          {invoice.shippingAddress.name}
        </span>
        <p className="text-[11px] text-muted-foreground truncate max-w-[150px]">
          {invoice.shippingAddress.city}, {invoice.shippingAddress.state}
        </p>
      </TableCell>
      <TableCell className="py-3">
        <span className="text-xs text-muted-foreground">
          {formatDate(invoice.issuedAt)}
        </span>
      </TableCell>
      <TableCell className="text-right py-3">
        <Badge
          variant="outline"
          className="font-mono text-xs bg-primary/10 text-primary border-primary/20"
        >
          {formatCurrency(invoice.totalAmount)}
        </Badge>
      </TableCell>
      <TableCell className="text-right pr-5 py-3">
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1.5 border-border hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-smooth"
          onClick={handleDownload}
          disabled={downloading}
          data-ocid={`admin_invoices.download_button.${index + 1}`}
        >
          <Download className="w-3 h-3" />
          {downloading ? "Generating…" : "PDF"}
        </Button>
      </TableCell>
    </TableRow>
  );
});

export default function AdminInvoices() {
  const { data: invoices, isLoading } = useGetAllInvoices();
  const [search, setSearch] = useState("");

  function handleExcelExport() {
    const allInvoices = invoices ?? [];
    if (allInvoices.length === 0) {
      toast.info("No invoices to export");
      return;
    }
    const rows = allInvoices.map((inv) => ({
      InvoiceNumber: inv.invoiceNumber,
      OrderId: inv.orderId,
      CustomerName: inv.customerName || inv.shippingAddress.name,
      CustomerEmail: inv.customerEmail || inv.shippingAddress.email || "",
      CustomerPhone: inv.customerPhone || inv.shippingAddress.phone || "",
      Items: inv.items
        .map((item) => `${item.productName} x${item.quantity}`)
        .join(", "),
      Subtotal: `₹${(Number(inv.subtotal) / 100).toFixed(2)}`,
      Discount: `₹${(Number(inv.discountAmount) / 100).toFixed(2)}`,
      Total: `₹${(Number(inv.totalAmount) / 100).toFixed(2)}`,
      PaymentMethod: inv.paymentMethod || "",
      PaymentRef: inv.paymentRef || "",
      OrderStatus: inv.orderStatus || "",
      IssuedAt: new Date(Number(inv.issuedAt) / 1_000_000).toLocaleDateString(
        "en-IN",
        { year: "numeric", month: "short", day: "numeric" },
      ),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Invoices");
    XLSX.writeFile(wb, "byteshop-invoices.xlsx");
    toast.success(`Exported ${rows.length} invoices to Excel`);
  }

  const filtered = useMemo(
    () =>
      (invoices ?? []).filter((inv) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.orderId.toLowerCase().includes(q) ||
          inv.shippingAddress.name.toLowerCase().includes(q)
        );
      }),
    [invoices, search],
  );

  return (
    <AdminLayout title="Invoices">
      <div
        className="px-4 sm:px-6 lg:px-8 py-6"
        data-ocid="admin_invoices_page"
      >
        {/* Toolbar: search + export */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search by invoice #, order ID, or customer…"
              className="pl-9 bg-muted/40 border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-ocid="admin_invoices.search_input"
            />
          </div>
          <Badge
            variant="outline"
            className="text-xs border-border text-muted-foreground"
          >
            {filtered.length} total
          </Badge>
          <Button
            size="sm"
            onClick={handleExcelExport}
            disabled={isLoading || (invoices ?? []).length === 0}
            className="ml-auto gap-1.5 text-xs font-medium"
            style={{ background: "#1a237e", color: "#fff" }}
            data-ocid="admin_invoices.export_excel_button"
          >
            <Download className="w-3.5 h-3.5" />
            Export to Excel
          </Button>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border overflow-hidden bg-card">
          {isLoading ? (
            <div
              className="p-5 space-y-3"
              data-ocid="admin_invoices.loading_state"
            >
              {["a", "b", "c", "d"].map((k) => (
                <Skeleton key={k} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center py-20 text-muted-foreground"
              data-ocid="admin_invoices.empty_state"
            >
              <FileText className="w-12 h-12 mb-3 opacity-40" />
              <p className="font-medium">
                {search ? "No matching invoices" : "No invoices yet"}
              </p>
              <p className="text-xs mt-1">
                {search
                  ? "Try a different search term"
                  : "Invoices are generated automatically when orders are placed"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border bg-muted/30 hover:bg-muted/30">
                  <TableHead className="pl-5 text-xs font-semibold text-muted-foreground py-3">
                    Invoice #
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Order ID
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Customer
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Issued
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right pr-5">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((inv, i) => (
                  <InvoiceRow key={inv.invoiceId} invoice={inv} index={i} />
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
