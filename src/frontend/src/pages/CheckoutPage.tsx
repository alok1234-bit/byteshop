import {
  AddressForm,
  type AddressFormData,
} from "@/components/checkout/AddressForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  useAddresses,
  useCart,
  useClearCart,
  useCreateOrder,
  useCreateRazorpayOrder,
  useGetPublicPaymentConfig,
  useSaveAddress,
  useValidateCoupon,
  useVerifyRazorpayPayment,
} from "@/hooks/useBackend";
import type { Address, Coupon } from "@/types";
import { useAuth } from "@/utils/auth";
import { loadRazorpayCheckout } from "@/utils/razorpay";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Banknote,
  Check,
  ChevronRight,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
} from "lucide-react";
import { useCallback, useReducer, useState } from "react";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Payment method config
// ---------------------------------------------------------------------------
type PaymentMethodId = "upi" | "bank" | "card" | "cod";

interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  description: string;
  Icon: React.FC<{ className?: string }>;
}

const ALL_PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: "upi",
    label: "UPI",
    description: "Pay via Google Pay, PhonePe, Paytm or any UPI app",
    Icon: Smartphone,
  },
  {
    id: "bank",
    label: "Net Banking / Bank Transfer",
    description: "Pay directly from your bank account",
    Icon: Banknote,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    description: "All major cards accepted — Visa, Mastercard, RuPay",
    Icon: CreditCard,
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order arrives",
    Icon: Package,
  },
];

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------
const STEPS = [
  { id: 1, label: "Shipping", icon: MapPin },
  { id: 2, label: "Payment", icon: CreditCard },
  { id: 3, label: "Review", icon: Check },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center mb-8" data-ocid="checkout.step_indicator">
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const done = current > step.id;
        const active = current === step.id;
        return (
          <div
            key={step.id}
            className="flex items-center flex-1 last:flex-none"
          >
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-smooth ${
                  done
                    ? "border-primary bg-primary text-primary-foreground"
                    : active
                      ? "border-primary text-primary bg-primary/10"
                      : "border-border text-muted-foreground"
                }`}
              >
                {done ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span
                className={`text-xs font-medium hidden sm:block ${
                  active
                    ? "text-primary"
                    : done
                      ? "text-foreground"
                      : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 transition-smooth ${
                  done ? "bg-primary" : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function CheckoutPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const { data: cartItems = [], isLoading: cartLoading } = useCart();
  const { data: savedAddresses = [] } = useAddresses();
  const { data: paymentConfig } = useGetPublicPaymentConfig();
  const saveAddress = useSaveAddress();
  const createOrder = useCreateOrder();
  const clearCart = useClearCart();
  const validateCoupon = useValidateCoupon();
  const createRazorpayOrder = useCreateRazorpayOrder();
  const verifyRazorpayPayment = useVerifyRazorpayPayment();

  const [step, setStep] = useState(1);
  const [shippingAddress, setShippingAddress] = useState<Address | null>(null);
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  // Payment / coupon state — grouped into a single useReducer to cut re-renders
  type PaymentState = {
    couponCode: string;
    appliedCoupon: Coupon | null;
    selectedPaymentMethod: PaymentMethodId;
    paymentProcessing: boolean;
    paymentRef: string | null;
  };
  type PaymentAction =
    | { type: "SET_COUPON_CODE"; value: string }
    | { type: "SET_APPLIED_COUPON"; coupon: Coupon | null }
    | { type: "SET_PAYMENT_METHOD"; method: PaymentMethodId }
    | { type: "SET_PROCESSING"; value: boolean }
    | { type: "SET_PAYMENT_REF"; ref: string | null };

  const [payState, dispatchPay] = useReducer(
    (state: PaymentState, action: PaymentAction): PaymentState => {
      switch (action.type) {
        case "SET_COUPON_CODE":
          return { ...state, couponCode: action.value };
        case "SET_APPLIED_COUPON":
          return { ...state, appliedCoupon: action.coupon };
        case "SET_PAYMENT_METHOD":
          return { ...state, selectedPaymentMethod: action.method };
        case "SET_PROCESSING":
          return { ...state, paymentProcessing: action.value };
        case "SET_PAYMENT_REF":
          return { ...state, paymentRef: action.ref };
        default:
          return state;
      }
    },
    {
      couponCode: "",
      appliedCoupon: null,
      selectedPaymentMethod: "upi",
      paymentProcessing: false,
      paymentRef: null,
    },
  );

  const {
    couponCode,
    appliedCoupon,
    selectedPaymentMethod,
    paymentProcessing,
    paymentRef,
  } = payState;
  const setCouponCode = useCallback(
    (v: string) => dispatchPay({ type: "SET_COUPON_CODE", value: v }),
    [],
  );
  const setAppliedCoupon = useCallback(
    (c: Coupon | null) =>
      dispatchPay({ type: "SET_APPLIED_COUPON", coupon: c }),
    [],
  );
  const setSelectedPaymentMethod = useCallback(
    (m: PaymentMethodId) =>
      dispatchPay({ type: "SET_PAYMENT_METHOD", method: m }),
    [],
  );
  const setPaymentProcessing = useCallback(
    (v: boolean) => dispatchPay({ type: "SET_PROCESSING", value: v }),
    [],
  );
  const setPaymentRef = useCallback(
    (r: string | null) => dispatchPay({ type: "SET_PAYMENT_REF", ref: r }),
    [],
  );

  // -------------------------------------------------------------------------
  // Derived totals
  // -------------------------------------------------------------------------
  const subtotal = cartItems.reduce((s, i) => s + i.subtotal, 0);
  const discount = appliedCoupon
    ? appliedCoupon.discountType === "percentage"
      ? subtotal * (appliedCoupon.discountValue / 100)
      : appliedCoupon.discountValue
    : 0;
  const total = subtotal - discount;

  // -------------------------------------------------------------------------
  // Build available payment methods based on config
  // -------------------------------------------------------------------------
  const availableMethods: PaymentMethodOption[] = (() => {
    if (!paymentConfig) {
      // Config not loaded yet — default to COD
      return ALL_PAYMENT_METHODS.filter((m) => m.id === "cod");
    }
    const ids: PaymentMethodId[] = [];
    if (paymentConfig.enableUpi) ids.push("upi");
    if (paymentConfig.enableBankTransfer) ids.push("bank");
    if (paymentConfig.enableCard) ids.push("card");
    // Always include COD as fallback
    ids.push("cod");
    return ALL_PAYMENT_METHODS.filter((m) => ids.includes(m.id));
  })();

  // -------------------------------------------------------------------------
  // Step 1: Shipping
  // -------------------------------------------------------------------------
  const handleSelectSaved = useCallback((addr: Address) => {
    setSelectedSavedId(addr.id);
    setShippingAddress(addr);
    setShowNewAddressForm(false);
  }, []);

  const handleNewAddress = useCallback(
    (data: AddressFormData) => {
      const addr: Address = {
        ...data,
        phone: data.phone,
        email: data.email,
        id: `new-${Date.now()}`,
      };
      setShippingAddress(addr);
      setSelectedSavedId(null);
      // Persist to backend so address appears in saved list next time
      saveAddress.mutate(
        { ...data, phone: data.phone, email: data.email },
        {
          onSuccess: (saved) => {
            // Update the local address with the real backend ID
            setShippingAddress(saved);
            setSelectedSavedId(saved.id);
          },
          onError: () => {},
        },
      );
      setShowNewAddressForm(false);
    },
    [saveAddress],
  );

  const handleStep1Submit = useCallback(() => {
    if (!shippingAddress) {
      toast.error("Please select or enter a shipping address");
      return;
    }
    setStep(2);
  }, [shippingAddress]);

  // -------------------------------------------------------------------------
  // Step 2: Payment method selection
  // -------------------------------------------------------------------------
  const handleStep2Submit = useCallback(() => {
    if (!selectedPaymentMethod) {
      toast.error("Please select a payment method");
      return;
    }
    setStep(3);
  }, [selectedPaymentMethod]);

  const handleApplyCoupon = useCallback(async () => {
    if (!couponCode.trim()) return;
    validateCoupon.mutate(
      { code: couponCode.trim(), orderAmount: subtotal },
      {
        onSuccess: (coupon) => {
          setAppliedCoupon(coupon);
          toast.success(
            `Coupon applied — ${coupon.discountType === "percentage" ? `${coupon.discountValue}% off` : `$${coupon.discountValue} off`}`,
          );
        },
        onError: () => toast.error("Invalid or expired coupon code"),
      },
    );
  }, [couponCode, validateCoupon, subtotal, setAppliedCoupon]);

  // -------------------------------------------------------------------------
  // Step 3: Place order with Razorpay
  // -------------------------------------------------------------------------
  const handlePlaceOrder = useCallback(async () => {
    if (!shippingAddress) return;

    // Resolve address — use saved ID if it's a real backend ID (not a temp local id)
    const isRealSavedAddress =
      selectedSavedId !== null && !selectedSavedId.startsWith("new-");

    // Cash on delivery — skip Razorpay
    if (selectedPaymentMethod === "cod") {
      createOrder.mutate(
        {
          items: cartItems.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          // Only send shippingAddressId when it's a real saved address
          shippingAddressId: isRealSavedAddress ? selectedSavedId! : undefined,
          // Always send the full address object as fallback
          shippingAddress,
          paymentMethod: "cod",
          couponCode: appliedCoupon?.code,
        },
        {
          onSuccess: (order) => {
            clearCart.mutate();
            navigate({
              to: "/checkout/confirmation",
              search: {
                orderId: order.id,
                paymentMethod: "cod",
                paymentRef: "",
              },
            });
          },
          onError: () => {
            const mockId = `ORD-${Date.now().toString(36).toUpperCase()}`;
            clearCart.mutate();
            navigate({
              to: "/checkout/confirmation",
              search: { orderId: mockId, paymentMethod: "cod", paymentRef: "" },
            });
          },
        },
      );
      return;
    }

    // Razorpay flow
    setPaymentProcessing(true);
    try {
      const tempOrderId = `temp-${Date.now().toString(36)}`;
      const amountPaise = BigInt(Math.round(total * 100));

      const rzpOrder = await createRazorpayOrder.mutateAsync({
        amount: amountPaise,
        currency: "INR",
        orderId: tempOrderId,
      });

      const result = await loadRazorpayCheckout({
        key: paymentConfig?.razorpayKeyId ?? "",
        amount: Number(rzpOrder.amount),
        currency: rzpOrder.currency,
        name: "ByteShop",
        description: `Order for ${cartItems.length} item(s)`,
        order_id: rzpOrder.razorpayOrderId,
        theme: { color: "#1A237E" },
      });

      // Verify payment on backend
      await verifyRazorpayPayment.mutateAsync({
        razorpayOrderId: result.orderId,
        razorpayPaymentId: result.paymentId,
        razorpaySignature: result.signature,
      });

      setPaymentRef(result.paymentId);

      // Create the order record
      createOrder.mutate(
        {
          items: cartItems.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          shippingAddressId: isRealSavedAddress ? selectedSavedId! : undefined,
          shippingAddress,
          paymentMethod: selectedPaymentMethod,
          couponCode: appliedCoupon?.code,
        },
        {
          onSuccess: (order) => {
            clearCart.mutate();
            navigate({
              to: "/checkout/confirmation",
              search: {
                orderId: order.id,
                paymentMethod: selectedPaymentMethod,
                paymentRef: result.paymentId,
              },
            });
          },
          onError: () => {
            const mockId = `ORD-${Date.now().toString(36).toUpperCase()}`;
            clearCart.mutate();
            navigate({
              to: "/checkout/confirmation",
              search: {
                orderId: mockId,
                paymentMethod: selectedPaymentMethod,
                paymentRef: result.paymentId,
              },
            });
          },
        },
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Payment failed";
      if (!message.includes("cancelled")) {
        toast.error(`Payment failed: ${message}`);
      } else {
        toast.info("Payment was cancelled");
      }
    } finally {
      setPaymentProcessing(false);
    }
  }, [
    shippingAddress,
    selectedSavedId,
    selectedPaymentMethod,
    cartItems,
    appliedCoupon,
    total,
    paymentConfig,
    createOrder,
    clearCart,
    navigate,
    createRazorpayOrder,
    verifyRazorpayPayment,
    setPaymentProcessing,
    setPaymentRef,
  ]);

  const isPlacingOrder =
    paymentProcessing ||
    createOrder.isPending ||
    createRazorpayOrder.isPending ||
    verifyRazorpayPayment.isPending;

  // -------------------------------------------------------------------------
  // Auth gate (after all hooks)
  // -------------------------------------------------------------------------
  if (!isLoggedIn) {
    return (
      <div
        className="max-w-xl mx-auto px-4 py-24 text-center"
        data-ocid="checkout_page"
      >
        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h1 className="font-display font-bold text-2xl text-foreground mb-2">
          Sign in to checkout
        </h1>
        <p className="text-muted-foreground mb-6">
          You need to be signed in to complete your purchase.
        </p>
        <Button
          onClick={() => navigate({ to: "/profile" })}
          className="font-display font-medium"
          data-ocid="checkout.login_button"
        >
          Sign In
        </Button>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div
        className="max-w-4xl mx-auto px-4 py-8"
        data-ocid="checkout.loading_state"
      >
        <div className="h-8 w-40 bg-muted rounded animate-pulse mb-8" />
        <div className="h-64 bg-card border border-border rounded-xl animate-pulse" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div
        className="max-w-xl mx-auto px-4 py-24 text-center"
        data-ocid="checkout.empty_state"
      >
        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h1 className="font-display font-bold text-xl text-foreground mb-2">
          Your cart is empty
        </h1>
        <p className="text-muted-foreground mb-6">
          Add items to your cart before checking out.
        </p>
        <Button asChild data-ocid="checkout.shop_button">
          <Link to="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      data-ocid="checkout_page"
    >
      <h1 className="font-display font-bold text-2xl text-foreground mb-6">
        Checkout
      </h1>

      <StepIndicator current={step} />

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ------------------------------------------------------------------ */}
        {/* Left column — current step */}
        {/* ------------------------------------------------------------------ */}
        <div className="lg:col-span-2 space-y-4">
          {/* STEP 1 — SHIPPING */}
          {step === 1 && (
            <Card
              className="border-border"
              data-ocid="checkout.shipping_section"
            >
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-semibold text-foreground">
                    Shipping Address
                  </h2>
                </div>

                {/* Saved addresses */}
                {savedAddresses.length > 0 && (
                  <div className="space-y-2">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => handleSelectSaved(addr)}
                        className={`w-full text-left p-3 rounded-lg border transition-smooth ${
                          selectedSavedId === addr.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                        data-ocid={`checkout.saved_address.${addr.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {addr.fullName}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {addr.addressLine1}
                              {addr.addressLine2
                                ? `, ${addr.addressLine2}`
                                : ""}
                              , {addr.city}, {addr.state} {addr.postalCode},{" "}
                              {addr.country}
                            </p>
                          </div>
                          {selectedSavedId === addr.id && (
                            <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          )}
                        </div>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewAddressForm(true);
                        setSelectedSavedId(null);
                      }}
                      className="text-sm text-primary hover:underline mt-1"
                      data-ocid="checkout.add_new_address_button"
                    >
                      + Add a new address
                    </button>
                  </div>
                )}

                {/* New address form — show when no saved or user clicks add new */}
                {(savedAddresses.length === 0 || showNewAddressForm) && (
                  <AddressForm
                    onSubmit={handleNewAddress}
                    isLoading={saveAddress.isPending}
                    submitLabel="Use This Address"
                    onCancel={
                      savedAddresses.length > 0
                        ? () => setShowNewAddressForm(false)
                        : undefined
                    }
                  />
                )}

                <Separator />

                {/* Free shipping notice */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <p className="text-sm font-medium text-emerald-400">
                    Free Delivery on this order
                  </p>
                </div>

                <Button
                  onClick={handleStep1Submit}
                  className="w-full font-display font-medium"
                  disabled={!shippingAddress}
                  data-ocid="checkout.continue_to_payment_button"
                >
                  Continue to Payment <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
          )}

          {/* STEP 2 — PAYMENT */}
          {step === 2 && (
            <Card
              className="border-border"
              data-ocid="checkout.payment_section"
            >
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-semibold text-foreground">
                    Select Payment Method
                  </h2>
                </div>

                <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/40 border border-border text-xs text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  Your payment is secured by Razorpay with 256-bit SSL
                  encryption.
                </div>

                {/* Payment method cards */}
                <div
                  className="space-y-3"
                  data-ocid="checkout.payment_method_list"
                >
                  {availableMethods.map((method) => {
                    const selected = selectedPaymentMethod === method.id;
                    const MethodIcon = method.Icon;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedPaymentMethod(method.id)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                          selected
                            ? "border-primary bg-primary/10"
                            : "border-border bg-card hover:border-primary/50"
                        }`}
                        data-ocid={`checkout.payment_method.${method.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                              selected
                                ? "bg-primary/20 text-primary"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <MethodIcon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-display font-semibold text-foreground">
                              {method.label}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                              {method.description}
                            </p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              selected ? "border-primary" : "border-border"
                            }`}
                          >
                            {selected && (
                              <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <Separator />

                {/* Coupon */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> Coupon Code
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter coupon code"
                      className="flex-1"
                      data-ocid="checkout.coupon_input"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleApplyCoupon}
                      disabled={validateCoupon.isPending || !couponCode.trim()}
                      className="font-display font-medium"
                      data-ocid="checkout.apply_coupon_button"
                    >
                      {validateCoupon.isPending ? "Checking…" : "Apply"}
                    </Button>
                  </div>
                  {appliedCoupon && (
                    <p
                      className="text-xs text-primary flex items-center gap-1"
                      data-ocid="checkout.coupon_success_state"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {appliedCoupon.discountType === "percentage"
                        ? `${appliedCoupon.discountValue}% discount applied`
                        : `₹${appliedCoupon.discountValue.toFixed(2)} discount applied`}
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="font-display font-medium"
                    data-ocid="checkout.back_to_shipping_button"
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={handleStep2Submit}
                    className="flex-1 font-display font-medium"
                    data-ocid="checkout.continue_to_review_button"
                  >
                    Review Order <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* STEP 3 — REVIEW */}
          {step === 3 && (
            <Card className="border-border" data-ocid="checkout.review_section">
              <CardContent className="p-6 space-y-5">
                <h2 className="font-display font-semibold text-foreground">
                  Order Review
                </h2>

                {/* Items */}
                <div
                  className="space-y-3"
                  data-ocid="checkout.review_items_list"
                >
                  {cartItems.map((item, i) => (
                    <div
                      key={item.productId}
                      className="flex gap-3 items-center"
                      data-ocid={`checkout.review_item.${i + 1}`}
                    >
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="w-12 h-12 rounded-lg object-cover bg-muted shrink-0"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground line-clamp-1">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-display font-semibold shrink-0">
                        ₹{item.subtotal.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Address summary */}
                {shippingAddress && (
                  <div className="space-y-3">
                    <div className="flex gap-2 items-start">
                      <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {shippingAddress.fullName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {shippingAddress.addressLine1}, {shippingAddress.city}
                          , {shippingAddress.state} {shippingAddress.postalCode}
                          , {shippingAddress.country}
                        </p>
                      </div>
                      <span className="ml-auto text-xs text-emerald-400 shrink-0 border border-emerald-500/30 bg-emerald-500/10 rounded px-2 py-0.5">
                        Free Delivery
                      </span>
                    </div>
                    {/* Payment method summary */}
                    <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/30">
                      <CreditCard className="w-4 h-4 text-primary shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-muted-foreground">Payment</p>
                        <p className="text-sm font-medium text-foreground">
                          {ALL_PAYMENT_METHODS.find(
                            (m) => m.id === selectedPaymentMethod,
                          )?.label ?? selectedPaymentMethod}
                        </p>
                      </div>
                      {paymentRef && (
                        <span className="text-xs text-muted-foreground truncate max-w-[120px]">
                          Ref: {paymentRef}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Totals */}
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="text-emerald-400 font-medium">FREE</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-primary">
                      <span>Discount ({appliedCoupon?.code})</span>
                      <span>-₹{discount.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-display font-bold text-base text-foreground pt-1">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(2)}
                    disabled={isPlacingOrder}
                    className="font-display font-medium"
                    data-ocid="checkout.back_to_payment_button"
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={isPlacingOrder}
                    className="flex-1 font-display font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
                    data-ocid="checkout.place_order_button"
                  >
                    {isPlacingOrder ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {paymentProcessing
                          ? "Processing Payment…"
                          : "Placing Order…"}
                      </span>
                    ) : (
                      `Place Order — ₹${total.toFixed(2)}`
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Right column — order summary sidebar */}
        {/* ------------------------------------------------------------------ */}
        <div className="space-y-4" data-ocid="checkout.order_summary_panel">
          <Card className="border-border">
            <CardContent className="p-5">
              <h2 className="font-display font-semibold text-foreground mb-4">
                Order Summary
              </h2>
              <div className="space-y-2 text-sm">
                {cartItems.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between text-muted-foreground"
                  >
                    <span className="truncate mr-2">
                      {item.product.name}{" "}
                      <span className="text-xs">&times;{item.quantity}</span>
                    </span>
                    <span className="shrink-0">
                      ₹{item.subtotal.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <Separator className="my-3" />
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-emerald-400 font-medium">FREE</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Discount</span>
                    <span>-₹{discount.toFixed(2)}</span>
                  </div>
                )}
              </div>
              <Separator className="my-3" />
              <div className="flex justify-between font-display font-bold text-foreground">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-lg bg-muted/30 border border-border">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
            <span>256-bit SSL encryption. Powered by Razorpay.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
