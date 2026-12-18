// ---------------------------------------------------------------------------
// Razorpay SDK loader + checkout utility
// ---------------------------------------------------------------------------

export interface RazorpayOptions {
  key: string;
  amount: number; // paise
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
    background_color?: string;
  };
}

export interface RazorpayResult {
  paymentId: string;
  orderId: string;
  signature: string;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: new (
      options: Record<string, unknown>,
    ) => {
      open(): void;
      on(event: string, handler: (data: Record<string, string>) => void): void;
    };
  }
}

/** Injects the Razorpay checkout.js script once and resolves when ready. */
function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Razorpay SDK")),
      );
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
    document.head.appendChild(script);
  });
}

/**
 * Load Razorpay SDK (if needed) and open the checkout modal.
 * Resolves with paymentId, orderId, and signature on success.
 * Rejects if the user dismisses the modal or payment fails.
 */
export async function loadRazorpayCheckout(
  options: RazorpayOptions,
): Promise<RazorpayResult> {
  await loadRazorpayScript();

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: options.key,
      amount: options.amount,
      currency: options.currency,
      name: options.name,
      description: options.description ?? "Order Payment",
      order_id: options.order_id,
      prefill: options.prefill ?? {},
      theme: options.theme ?? { color: "#1A237E" },
      modal: {
        ondismiss: () => reject(new Error("Payment cancelled by user")),
      },
      handler: (response: Record<string, string>) => {
        resolve({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
        });
      },
    });
    rzp.open();
  });
}
