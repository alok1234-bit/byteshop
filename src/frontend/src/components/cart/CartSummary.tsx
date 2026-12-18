import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useValidateCoupon } from "@/hooks/useBackend";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Lock, ReceiptText, Tag, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const TAX_RATE = 0.08;

interface CartSummaryProps {
  subtotal: number;
  /** Whether to show checkout CTA (hide on checkout page) */
  showCheckoutButton?: boolean;
  /** Called when "Proceed to Checkout" is clicked (only applies if showCheckoutButton is true) */
  onCheckout?: () => void;
  /** Extra className for the card wrapper */
  className?: string;
}

export function CartSummary({
  subtotal,
  showCheckoutButton = true,
  onCheckout,
  className = "",
}: CartSummaryProps) {
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const validateCoupon = useValidateCoupon();

  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;
  const taxableAmount = subtotal - couponDiscount;
  const tax = taxableAmount > 0 ? taxableAmount * TAX_RATE : 0;
  const total = taxableAmount + tax;
  const savings = subtotal - taxableAmount;

  function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    validateCoupon.mutate(
      { code: couponCode.trim().toUpperCase(), orderAmount: subtotal },
      {
        onSuccess: (coupon) => {
          const discount =
            coupon.discountType === "percentage"
              ? (subtotal * coupon.discountValue) / 100
              : coupon.discountValue;
          setAppliedCoupon({ code: coupon.code, discount });
          toast.success(`Coupon applied! You save $${discount.toFixed(2)}`);
          setCouponCode("");
        },
        onError: () => toast.error("Invalid or expired coupon code"),
      },
    );
  }

  return (
    <Card
      className={`border-border bg-card ${className}`}
      data-ocid="cart.summary_panel"
    >
      <CardContent className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-primary" />
          <h2 className="font-display font-semibold text-foreground">
            Order Summary
          </h2>
        </div>

        <Separator />

        {/* Line items */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="font-medium text-foreground">
              ${subtotal.toFixed(2)}
            </span>
          </div>

          {appliedCoupon && savings > 0 && (
            <div className="flex justify-between text-emerald-500">
              <span className="flex items-center gap-1">
                <Tag className="w-3 h-3" />
                Coupon ({appliedCoupon.code})
              </span>
              <span>-${savings.toFixed(2)}</span>
            </div>
          )}

          <div className="flex justify-between text-muted-foreground">
            <span className="flex items-center gap-1">
              <Truck className="w-3 h-3" />
              Shipping
            </span>
            <Badge
              variant="secondary"
              className="text-emerald-500 bg-emerald-500/10 border-0 text-xs px-1.5 py-0"
            >
              FREE
            </Badge>
          </div>

          <div className="flex justify-between text-muted-foreground">
            <span>Estimated Tax (8%)</span>
            <span className="font-medium text-foreground">
              ${tax.toFixed(2)}
            </span>
          </div>
        </div>

        <Separator />

        {/* Total */}
        <div className="flex justify-between font-display font-bold text-base text-foreground">
          <span>Total</span>
          <span className="text-primary text-lg">${total.toFixed(2)}</span>
        </div>

        {/* Coupon input */}
        <div className="space-y-2" data-ocid="cart.coupon_section">
          <p className="text-xs text-muted-foreground font-medium">
            Have a coupon?
          </p>
          <div className="flex gap-2">
            <Input
              placeholder="Enter code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="h-8 text-xs bg-background border-input"
              onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
              data-ocid="cart.coupon_input"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs shrink-0"
              onClick={handleApplyCoupon}
              disabled={validateCoupon.isPending || !couponCode.trim()}
              data-ocid="cart.apply_coupon_button"
            >
              {validateCoupon.isPending ? "..." : "Apply"}
            </Button>
          </div>
        </div>

        {/* Checkout CTA */}
        {showCheckoutButton && (
          <Button
            className="w-full font-display font-semibold h-11 text-sm tracking-wide"
            onClick={onCheckout}
            asChild={!onCheckout}
            data-ocid="cart.checkout_button"
          >
            {onCheckout ? (
              <span className="flex items-center justify-center gap-2">
                Proceed to Checkout
                <ChevronRight className="w-4 h-4" />
              </span>
            ) : (
              <Link to="/checkout" search={{}}>
                <span className="flex items-center justify-center gap-2">
                  Proceed to Checkout
                  <ChevronRight className="w-4 h-4" />
                </span>
              </Link>
            )}
          </Button>
        )}

        {/* Trust signals */}
        <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
          <Lock className="w-3 h-3" />
          <span className="text-xs">Secure checkout · SSL encrypted</span>
        </div>
      </CardContent>
    </Card>
  );
}
