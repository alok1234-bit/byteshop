import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddToCart,
  useRemoveFromWishlist,
  useWishlist,
} from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import type { Product } from "@/types";
import { Link } from "@tanstack/react-router";
import { Heart, PackageSearch, ShoppingCart, Star } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";

const GRADIENT_CLASSES = [
  "from-cyan-900/60 to-slate-800",
  "from-violet-900/60 to-slate-800",
  "from-emerald-900/60 to-slate-800",
  "from-rose-900/60 to-slate-800",
  "from-amber-900/60 to-slate-800",
  "from-indigo-900/60 to-slate-800",
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`w-3 h-3 ${
            s <= Math.round(rating)
              ? "text-amber-400 fill-amber-400"
              : "text-muted-foreground"
          }`}
        />
      ))}
      <span className="text-xs text-muted-foreground ml-1">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

interface WishlistCardProps {
  product: Product;
  index: number;
  onAddToCart: (id: string) => void;
  onRemove: (id: string) => void;
  addingId: string | null;
  removingId: string | null;
}

function WishlistCard({
  product,
  index,
  onAddToCart,
  onRemove,
  addingId,
  removingId,
}: WishlistCardProps) {
  const gradient = GRADIENT_CLASSES[index % GRADIENT_CLASSES.length];
  const isRemoving = removingId === product.id;

  return (
    <Card
      className={`overflow-hidden border-border bg-card hover:border-primary/40 transition-smooth group ${
        isRemoving ? "opacity-50 pointer-events-none" : ""
      }`}
      data-ocid={`wishlist.item.${index + 1}`}
    >
      <Link to="/products/$id" params={{ id: product.id }}>
        <div
          className={`aspect-square bg-gradient-to-br ${gradient} overflow-hidden relative`}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-150"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isNew && (
              <Badge className="bg-primary text-primary-foreground text-xs px-1.5 py-0 h-5 border-0">
                New
              </Badge>
            )}
            {product.discount && (
              <Badge className="bg-rose-500 text-white text-xs px-1.5 py-0 h-5 border-0">
                -{product.discount}%
              </Badge>
            )}
          </div>
          <button
            type="button"
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background/80 flex items-center justify-center hover:bg-destructive/20 hover:text-destructive transition-colors"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemove(product.id);
            }}
            aria-label="Remove from wishlist"
            data-ocid={`wishlist.delete_button.${index + 1}`}
          >
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
          </button>
        </div>
      </Link>

      <CardContent className="p-3 space-y-2">
        {product.brand && (
          <p className="text-xs text-muted-foreground">{product.brand}</p>
        )}
        <Link to="/products/$id" params={{ id: product.id }}>
          <h3 className="text-sm font-display font-medium text-foreground line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <StarRating rating={product.rating} />
        <div className="flex items-baseline gap-2">
          <span className="font-display font-bold text-sm text-primary">
            ${product.price.toFixed(2)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>
        {product.stock <= 5 && product.stock > 0 && (
          <p className="text-xs text-amber-500">Only {product.stock} left!</p>
        )}
        {product.stock === 0 && (
          <p className="text-xs text-destructive">Out of stock</p>
        )}
        <Button
          size="sm"
          className="w-full text-xs h-8 font-display font-medium"
          disabled={product.stock === 0 || addingId === product.id}
          onClick={() => onAddToCart(product.id)}
          data-ocid={`wishlist.add_to_cart_button.${index + 1}`}
        >
          <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
          {addingId === product.id ? "Adding..." : "Add to Cart"}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function WishlistPage() {
  const { data: items, isLoading } = useWishlist();
  const remove = useRemoveFromWishlist();
  const addToCart = useAddToCart();
  const setWishlistCount = useStore((s) => s.setWishlistCount);
  const setCartCount = useStore((s) => s.setCartCount);
  const cartCount = useStore((s) => s.cartCount);

  useEffect(() => {
    setWishlistCount(items?.length ?? 0);
  }, [items?.length, setWishlistCount]);

  function handleAddToCart(productId: string) {
    addToCart.mutate(
      { productId, quantity: 1 },
      {
        onSuccess: () => {
          toast.success("Added to cart");
          setCartCount(cartCount + 1);
        },
        onError: () => toast.error("Failed to add to cart"),
      },
    );
  }

  function handleRemove(productId: string) {
    remove.mutate(productId, {
      onSuccess: () => {
        toast.success("Removed from wishlist");
      },
      onError: () => toast.error("Failed to remove"),
    });
  }

  const addingId =
    addToCart.isPending && addToCart.variables
      ? (addToCart.variables as { productId: string }).productId
      : null;

  const removingId =
    remove.isPending && remove.variables ? (remove.variables as string) : null;

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      data-ocid="wishlist_page"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <h1 className="font-display font-bold text-2xl text-foreground">
            Wishlist
          </h1>
          {!!items?.length && (
            <Badge
              variant="secondary"
              className="bg-primary/15 text-primary border-0 font-display"
            >
              {items.length} {items.length === 1 ? "item" : "items"}
            </Badge>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          asChild
          className="text-muted-foreground"
          data-ocid="wishlist.browse_link"
        >
          <Link to="/products" search={{}}>
            Browse Products
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          data-ocid="wishlist.loading_state"
        >
          {["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((k) => (
            <Skeleton key={k} className="h-80 rounded-xl" />
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <div
          className="text-center py-28 flex flex-col items-center"
          data-ocid="wishlist.empty_state"
        >
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <PackageSearch className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-2">
            Your wishlist is empty
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xs">
            Save the products you love to find them easily later. Tap the heart
            icon on any product to get started.
          </p>
          <Button
            size="lg"
            className="font-display font-semibold h-11 px-8"
            asChild
            data-ocid="wishlist.shop_now_button"
          >
            <Link to="/products" search={{}}>
              Browse Products
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map((product, i) => (
            <WishlistCard
              key={product.id}
              product={product}
              index={i}
              onAddToCart={handleAddToCart}
              onRemove={handleRemove}
              addingId={addingId}
              removingId={removingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
