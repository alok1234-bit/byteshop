import { CartSummary } from "@/components/cart/CartSummary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCart,
  useClearCart,
  useRemoveFromCart,
  useUpdateCartItem,
} from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

const GRADIENT_CLASSES = [
  "from-[oklch(0.12_0.08_265)] to-[oklch(0.1_0_0)]",
  "from-[oklch(0.15_0.06_265)] to-[oklch(0.1_0_0)]",
  "from-[oklch(0.18_0.08_265)] to-[oklch(0.1_0_0)]",
  "from-[oklch(0.12_0.05_265)] to-[oklch(0.15_0_0)]",
  "from-[oklch(0.20_0.08_265)] to-[oklch(0.1_0_0)]",
];

export default function CartPage() {
  const { data: cartItems, isLoading } = useCart();
  const removeItem = useRemoveFromCart();
  const updateItem = useUpdateCartItem();
  const clearCart = useClearCart();
  const setCartCount = useStore((s) => s.setCartCount);

  const debounceRefs = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );

  const subtotal =
    cartItems?.reduce((sum, item) => sum + item.subtotal, 0) ?? 0;
  const itemCount = cartItems?.reduce((n, item) => n + item.quantity, 0) ?? 0;

  useEffect(() => {
    setCartCount(itemCount);
  }, [itemCount, setCartCount]);

  const handleQuantityChange = useCallback(
    (productId: string, quantity: number) => {
      if (quantity < 1) return;
      if (debounceRefs.current[productId]) {
        clearTimeout(debounceRefs.current[productId]);
      }
      debounceRefs.current[productId] = setTimeout(() => {
        updateItem.mutate(
          { productId, quantity },
          { onError: () => toast.error("Failed to update quantity") },
        );
      }, 350);
    },
    [updateItem],
  );

  if (isLoading) {
    return (
      <div
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
        data-ocid="cart.loading_state"
      >
        <Skeleton className="h-8 w-40 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {["s1", "s2", "s3"].map((k) => (
              <Skeleton key={k} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      data-ocid="cart_page"
    >
      {/* Page header */}
      <div className="flex items-center gap-3 mb-8">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="text-muted-foreground hover:text-foreground -ml-2"
          data-ocid="cart.back_button"
        >
          <Link to="/products" search={{}}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            Continue Shopping
          </Link>
        </Button>
        <Separator orientation="vertical" className="h-5" />
        <div className="flex items-center gap-2">
          <h1 className="font-display font-bold text-2xl text-foreground">
            Your Cart
          </h1>
          {itemCount > 0 && (
            <Badge
              variant="secondary"
              className="bg-primary/15 text-primary border-0 font-display"
            >
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </Badge>
          )}
        </div>
      </div>

      {!cartItems || cartItems.length === 0 ? (
        <div
          className="text-center py-28 flex flex-col items-center"
          data-ocid="cart.empty_state"
        >
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <ShoppingCart className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-2">
            Your cart is empty
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xs">
            Looks like you haven't added anything yet. Start exploring our
            products!
          </p>
          <Button
            size="lg"
            className="font-display font-semibold h-11 px-8"
            asChild
            data-ocid="cart.shop_now_button"
          >
            <Link to="/products" search={{}}>
              Start Shopping
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex justify-end mb-1">
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
                onClick={() =>
                  clearCart.mutate(undefined, {
                    onSuccess: () => toast.success("Cart cleared"),
                    onError: () => toast.error("Failed to clear cart"),
                  })
                }
                data-ocid="cart.clear_button"
              >
                <Trash2 className="w-3 h-3" />
                Clear all
              </button>
            </div>

            {cartItems.map((item, i) => {
              const gradientClass =
                GRADIENT_CLASSES[i % GRADIENT_CLASSES.length];
              const isLowStock = item.product.stock <= 5;
              return (
                <Card
                  key={item.productId}
                  className="border-border bg-card hover:border-primary/30 transition-smooth"
                  data-ocid={`cart.item.${i + 1}`}
                >
                  <CardContent className="flex gap-4 p-4">
                    <Link
                      to="/products/$id"
                      params={{ id: item.productId }}
                      className="shrink-0"
                    >
                      <div
                        className={`w-20 h-20 rounded-xl overflow-hidden bg-gradient-to-br ${gradientClass} flex items-center justify-center`}
                      >
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            (
                              e.currentTarget as HTMLImageElement
                            ).style.display = "none";
                          }}
                        />
                      </div>
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link to="/products/$id" params={{ id: item.productId }}>
                        <h3 className="font-display font-medium text-foreground text-sm line-clamp-2 hover:text-primary transition-colors">
                          {item.product.name}
                        </h3>
                      </Link>
                      {item.product.brand && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.product.brand}
                        </p>
                      )}

                      {isLowStock && (
                        <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                          <AlertTriangle className="w-3 h-3" />
                          Only {item.product.stock} left in stock
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-border rounded-lg overflow-hidden h-8">
                          <button
                            type="button"
                            className="px-2.5 h-full hover:bg-muted transition-colors disabled:opacity-40"
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity - 1,
                              )
                            }
                            disabled={
                              item.quantity <= 1 || updateItem.isPending
                            }
                            aria-label="Decrease quantity"
                            data-ocid={`cart.decrease_qty_button.${i + 1}`}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-display font-medium select-none">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="px-2.5 h-full hover:bg-muted transition-colors disabled:opacity-40"
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity + 1,
                              )
                            }
                            disabled={
                              item.quantity >= item.product.stock ||
                              updateItem.isPending
                            }
                            aria-label="Increase quantity"
                            data-ocid={`cart.increase_qty_button.${i + 1}`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          {item.product.originalPrice && (
                            <span className="text-xs text-muted-foreground line-through">
                              $
                              {(
                                item.product.originalPrice * item.quantity
                              ).toFixed(2)}
                            </span>
                          )}
                          <span className="font-display font-bold text-sm text-primary">
                            ${item.subtotal.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="text-muted-foreground hover:text-destructive transition-colors self-start mt-0.5 p-1 rounded hover:bg-destructive/10"
                      onClick={() =>
                        removeItem.mutate(item.productId, {
                          onSuccess: () => toast.success("Item removed"),
                          onError: () => toast.error("Failed to remove item"),
                        })
                      }
                      aria-label="Remove item"
                      data-ocid={`cart.delete_button.${i + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Order summary */}
          <div className="lg:sticky lg:top-24">
            <CartSummary subtotal={subtotal} showCheckoutButton />
          </div>
        </div>
      )}
    </div>
  );
}
