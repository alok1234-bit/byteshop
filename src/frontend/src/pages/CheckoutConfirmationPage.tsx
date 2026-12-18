import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart, useGetInvoiceByOrderId } from "@/hooks/useBackend";
import { generateInvoicePdf } from "@/utils/invoicePdf";
import { Link, useSearch } from "@tanstack/react-router";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  FileDown,
  MapPin,
  Package,
  ShoppingBag,
  Smartphone,
  Truck,
} from "lucide-react";

// Estimated delivery: 5 business days from now
function getEstimatedDelivery(): string {
  const date = new Date();
  let days = 0;
  while (days < 5) {
    date.setDate(date.getDate() + 1);
    const dow = date.getDay();
    if (dow !== 0 && dow !== 6) days++;
  }
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function CheckoutConfirmationPage() {
  // The orderId + payment info comes from search params
  const search = useSearch({ strict: false }) as {
    orderId?: string;
    paymentMethod?: string;
    paymentRef?: string;
  };
  const orderId =
    search?.orderId ?? `ORD-${Date.now().toString(36).toUpperCase()}`;
  const paymentMethod = search?.paymentMethod ?? "";
  const paymentRef = search?.paymentRef ?? "";
  const estimatedDelivery = getEstimatedDelivery();

  // Map payment method id to label + icon
  const PAYMENT_LABELS: Record<
    string,
    { label: string; Icon: React.FC<{ className?: string }> }
  > = {
    upi: { label: "UPI", Icon: Smartphone },
    bank: { label: "Net Banking / Bank Transfer", Icon: Banknote },
    card: { label: "Credit / Debit Card", Icon: CreditCard },
    cod: { label: "Cash on Delivery", Icon: Package },
  };
  const paymentDisplay = paymentMethod
    ? (PAYMENT_LABELS[paymentMethod] ?? {
        label: paymentMethod,
        Icon: CreditCard,
      })
    : null;

  // Retrieve cart snapshot before it was cleared (may be empty)
  const { data: cartSnapshot = [] } = useCart();

  // Fetch invoice for this order (auto-generated on checkout)
  const { data: invoice, isLoading: invoiceLoading } =
    useGetInvoiceByOrderId(orderId);

  function handleDownloadInvoice() {
    if (invoice) {
      generateInvoicePdf(invoice);
    }
  }

  // Stub sample items for review if cart already cleared
  const displayItems =
    cartSnapshot.length > 0
      ? cartSnapshot
      : [
          {
            productId: "sample",
            quantity: 1,
            subtotal: 0,
            product: {
              id: "sample",
              name: "Your order items",
              description: "",
              price: 0,
              category: "",
              imageUrl: "/assets/images/placeholder.svg",
              stock: 0,
              rating: 5,
              reviewCount: 0,
            },
          },
        ];

  return (
    <div
      className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      data-ocid="confirmation_page"
    >
      {/* Success hero */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-10 h-10 text-primary" />
        </div>
        <h1 className="font-display font-bold text-3xl text-foreground mb-2">
          Order Confirmed!
        </h1>
        <p className="text-muted-foreground">
          Thank you for shopping with ByteShop. Your order is being processed.
        </p>
      </div>

      {/* Order info card */}
      <Card className="border-border mb-6" data-ocid="confirmation.order_card">
        <CardContent className="p-6 space-y-5">
          {/* Order number + delivery */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border">
              <Package className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">
                  Order number
                </p>
                <p
                  className="font-display font-bold text-foreground text-sm"
                  data-ocid="confirmation.order_number"
                >
                  {orderId}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border">
              <Truck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">
                  Estimated delivery
                </p>
                <p className="font-display font-semibold text-foreground text-sm">
                  {estimatedDelivery}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Order items table */}
          <div>
            <h2 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-primary" /> Order Items
            </h2>
            <div className="space-y-3" data-ocid="confirmation.items_list">
              {displayItems.map((item, i) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3"
                  data-ocid={`confirmation.item.${i + 1}`}
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-12 h-12 rounded-lg object-cover bg-muted shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground line-clamp-1">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  {item.subtotal > 0 && (
                    <span className="text-sm font-display font-semibold shrink-0">
                      ${item.subtotal.toFixed(2)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Payment details */}
          {paymentDisplay && (
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border">
              <paymentDisplay.Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">
                  Payment method
                </p>
                <p className="text-sm font-medium text-foreground">
                  {paymentDisplay.label}
                </p>
                {paymentRef && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    Transaction ID:{" "}
                    <span className="font-mono text-foreground">
                      {paymentRef}
                    </span>
                  </p>
                )}
              </div>
              <Badge variant="outline" className="text-xs shrink-0">
                {paymentMethod === "cod" ? "Pending" : "Paid"}
              </Badge>
            </div>
          )}

          {/* Shipping address */}
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">
                Shipping to
              </p>
              <p className="text-sm text-foreground">
                Your selected shipping address
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CTAs */}
      <div
        className="flex flex-col sm:flex-row gap-3 justify-center"
        data-ocid="confirmation.actions"
      >
        <Button
          asChild
          className="font-display font-semibold"
          data-ocid="confirmation.view_orders_button"
        >
          <Link to="/orders">
            View My Orders <ArrowRight className="w-4 h-4 ml-1.5" />
          </Link>
        </Button>
        <Button
          type="button"
          onClick={handleDownloadInvoice}
          disabled={invoiceLoading || !invoice}
          className="font-display font-medium gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
          data-ocid="confirmation.download_invoice_button"
        >
          <FileDown className="w-4 h-4" />
          {invoiceLoading
            ? "Generating Invoice..."
            : invoice
              ? "Download Invoice"
              : "Invoice Unavailable"}
        </Button>
        <Button
          variant="outline"
          asChild
          className="font-display font-medium"
          data-ocid="confirmation.continue_shopping_button"
        >
          <Link to="/products" search={{}}>
            Continue Shopping
          </Link>
        </Button>
      </div>
    </div>
  );
}
