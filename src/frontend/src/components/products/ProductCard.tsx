import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAddToCart, useAddToWishlist } from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import type { Product } from "@/types";
import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
  index?: number;
}

/** Maps a category slug to a gradient for the fallback image background */
const CATEGORY_GRADIENTS: Record<string, string> = {
  electronics: "from-[oklch(0.20_0.06_240)] to-[oklch(0.14_0.08_210)]",
  clothing: "from-[oklch(0.20_0.06_290)] to-[oklch(0.14_0.08_320)]",
  "home-garden": "from-[oklch(0.20_0.06_155)] to-[oklch(0.14_0.08_180)]",
  sports: "from-[oklch(0.20_0.06_60)] to-[oklch(0.14_0.08_40)]",
  books: "from-[oklch(0.20_0.06_25)] to-[oklch(0.14_0.08_10)]",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {["s1", "s2", "s3", "s4", "s5"].map((key, i) => (
        <Star
          key={key}
          className={`w-3.5 h-3.5 ${
            i < Math.round(rating)
              ? "fill-primary text-primary"
              : "fill-transparent text-muted-foreground/40"
          }`}
        />
      ))}
    </div>
  );
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const { cartCount, setCartCount } = useStore();

  const gradient =
    CATEGORY_GRADIENTS[product.category] ??
    "from-[oklch(0.20_0.04_260)] to-[oklch(0.14_0.06_240)]";

  const isPlaceholder =
    !product.imageUrl || product.imageUrl === "/assets/images/placeholder.svg";

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    addToCart.mutate(
      { productId: product.id, quantity: 1 },
      {
        onSuccess: () => {
          setCartCount(cartCount + 1);
          toast.success("Added to cart", { description: product.name });
        },
        onError: () => toast.error("Failed to add to cart"),
      },
    );
  }

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    addToWishlist.mutate(product.id, {
      onSuccess: () =>
        toast.success("Added to wishlist", { description: product.name }),
      onError: () => toast.error("Failed to update wishlist"),
    });
  }

  return (
    <article
      className="group relative flex flex-col rounded-xl border border-border/50 bg-card overflow-hidden hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 transition-smooth"
      data-ocid={`products.item.${index + 1}`}
    >
      {/* Image area */}
      <Link
        to="/products/$id"
        params={{ id: product.id }}
        className="block relative overflow-hidden"
        aria-label={product.name}
      >
        <div
          className={`relative w-full aspect-[4/3] bg-gradient-to-br ${gradient} flex items-center justify-center`}
        >
          {isPlaceholder ? (
            <div className="flex flex-col items-center gap-2 opacity-30">
              <ShoppingCart className="w-10 h-10 text-foreground" />
              <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest">
                {product.brand ?? product.category}
              </span>
            </div>
          ) : (
            <img
              src={product.imageUrl || "/assets/images/placeholder.svg"}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-smooth"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/assets/images/placeholder.svg";
              }}
            />
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isNew && (
              <Badge className="text-[10px] px-1.5 py-0.5 bg-primary text-primary-foreground">
                New
              </Badge>
            )}
            {product.discount && (
              <Badge
                variant="destructive"
                className="text-[10px] px-1.5 py-0.5"
              >
                -{product.discount}%
              </Badge>
            )}
          </div>

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <span className="text-sm font-semibold text-muted-foreground tracking-wide">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Add to wishlist"
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-card/70 border border-border/50 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:border-primary/50 hover:text-primary transition-smooth"
          data-ocid={`products.wishlist.${index + 1}`}
        >
          <Heart className="w-4 h-4" />
        </button>
      </Link>

      {/* Info area */}
      <div className="flex flex-col flex-1 p-3 gap-2">
        {/* Brand */}
        {product.brand && (
          <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            {product.brand}
          </span>
        )}

        {/* Name */}
        <Link
          to="/products/$id"
          params={{ id: product.id }}
          className="text-sm font-semibold text-foreground hover:text-primary transition-colors duration-200 line-clamp-2 min-h-[2.5rem]"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-[11px] text-muted-foreground">
            ({product.reviewCount})
          </span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-auto pt-1">
          <span className="text-base font-bold text-foreground">
            ${product.price.toFixed(2)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Add to cart */}
        <Button
          size="sm"
          className="w-full mt-1 gap-2 font-medium transition-smooth"
          onClick={handleAddToCart}
          disabled={product.stock === 0 || addToCart.isPending}
          aria-label={`Add ${product.name} to cart`}
          data-ocid={`products.add_to_cart.${index + 1}`}
        >
          <ShoppingCart className="w-4 h-4" />
          {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
    </article>
  );
}
