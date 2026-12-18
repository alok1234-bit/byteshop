import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddReview,
  useAddToCart,
  useAddToWishlist,
  useProduct,
  useProductReviews,
  useProducts,
} from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import type { Product, Review } from "@/types";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle,
  Heart,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Truck,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Star rating picker
// ---------------------------------------------------------------------------
function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              n <= (hover || value)
                ? "fill-primary text-primary"
                : "text-muted-foreground"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Review item
// ---------------------------------------------------------------------------
function ReviewItem({ review }: { review: Review }) {
  return (
    <div className="flex flex-col gap-2 py-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-display font-bold text-sm">
          {review.userName.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {review.userName}
          </p>
          <p className="text-xs text-muted-foreground">
            {new Date(review.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={`w-3.5 h-3.5 ${
                n <= review.rating
                  ? "fill-primary text-primary"
                  : "text-muted-foreground"
              }`}
            />
          ))}
        </div>
      </div>
      {review.title && (
        <p className="text-sm font-semibold text-foreground">{review.title}</p>
      )}
      <p className="text-sm text-muted-foreground leading-relaxed">
        {review.body}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Add Review form
// ---------------------------------------------------------------------------
function AddReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [title, setTitle] = useState("");
  const addReview = useAddReview();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) {
      toast.error("Please select a star rating");
      return;
    }
    if (!body.trim()) {
      toast.error("Please write a review");
      return;
    }
    addReview.mutate(
      { productId, rating, title, body },
      {
        onSuccess: () => {
          toast.success("Review submitted!");
          setRating(0);
          setBody("");
          setTitle("");
        },
        onError: () => toast.error("Failed to submit review"),
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-muted/40 rounded-xl p-5 flex flex-col gap-4"
      data-ocid="product_detail.review_form"
    >
      <h3 className="font-display font-semibold text-foreground">
        Write a Review
      </h3>
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground mb-1">Your rating *</p>
        <StarPicker value={rating} onChange={setRating} />
        <div
          className="text-xs text-destructive mt-1 hidden"
          data-ocid="product_detail.rating_field_error"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="review-title" className="text-xs text-muted-foreground">
          Review title (optional)
        </label>
        <input
          id="review-title"
          type="text"
          placeholder="Summarize your experience"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          data-ocid="product_detail.review_title_input"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="review-body" className="text-xs text-muted-foreground">
          Review *
        </label>
        <Textarea
          id="review-body"
          placeholder="Share details about your experience…"
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="resize-none"
          data-ocid="product_detail.review_textarea"
        />
      </div>
      <Button
        type="submit"
        disabled={addReview.isPending}
        data-ocid="product_detail.review_submit_button"
      >
        {addReview.isPending ? "Submitting…" : "Submit Review"}
      </Button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Related product card
// ---------------------------------------------------------------------------
function RelatedCard({ product }: { product: Product }) {
  return (
    <Link
      to="/products/$id"
      params={{ id: product.id }}
      className="group block"
    >
      <Card className="overflow-hidden border-border hover:border-primary/60 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
        <div className="relative aspect-square bg-muted overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
        <CardContent className="p-3">
          <p className="text-sm font-display font-medium text-foreground line-clamp-1">
            {product.name}
          </p>
          <p className="font-display font-bold text-foreground mt-1">
            ${product.price.toFixed(2)}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function ProductDetailPage() {
  const { id } = useParams({ from: "/products/$id" });
  const { data: product, isLoading } = useProduct(id);
  const { data: reviews, isLoading: reviewsLoading } = useProductReviews(id);
  const { data: allProducts } = useProducts();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const { cartCount, setCartCount } = useStore();

  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  if (isLoading) {
    return (
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        data-ocid="product_detail.loading_state"
      >
        <div className="grid md:grid-cols-2 gap-10">
          <div className="flex flex-col gap-3">
            <Skeleton className="aspect-square rounded-xl" />
            <div className="flex gap-2">
              {["t1", "t2", "t3"].map((k) => (
                <Skeleton key={k} className="w-16 h-16 rounded-lg" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center"
        data-ocid="product_detail.error_state"
      >
        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-display font-semibold text-xl text-foreground mb-2">
          Product not found
        </h2>
        <p className="text-muted-foreground mb-6">
          This product may no longer be available.
        </p>
        <Button asChild>
          <Link to="/products" search={{}}>
            Browse Products
          </Link>
        </Button>
      </div>
    );
  }

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [product.imageUrl];

  const relatedProducts = (allProducts ?? [])
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const avgRating =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : product.rating;

  const handleAddToCart = () => {
    if (!product) return;
    addToCart.mutate(
      { productId: String(product.id), quantity: Math.max(1, qty) },
      {
        onSuccess: () => {
          toast.success(`${product.name} added to cart`);
          // cart query is invalidated by useAddToCart — update count optimistically
          setCartCount(cartCount + qty);
        },
        onError: (err) =>
          toast.error(
            err?.message && err.message !== "Failed to add to cart"
              ? err.message
              : "Failed to add to cart. Please try again.",
          ),
      },
    );
  };

  const handleWishlist = () => {
    addToWishlist.mutate(product.id, {
      onSuccess: () => toast.success("Added to wishlist"),
      onError: () => toast.error("Failed to add to wishlist"),
    });
  };

  const specifications = [
    { label: "Brand", value: product.brand ?? "—" },
    { label: "Category", value: product.category },
    { label: "Stock", value: `${product.stock} units` },
    { label: "Rating", value: `${product.rating} / 5` },
    { label: "Reviews", value: product.reviewCount.toString() },
  ];

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      data-ocid="product_detail_page"
    >
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link
          to="/products"
          search={{}}
          className="hover:text-foreground transition-colors flex items-center gap-1"
          data-ocid="product_detail.back_link"
        >
          <ArrowLeft className="w-4 h-4" />
          Products
        </Link>
        <span>/</span>
        <span className="capitalize text-muted-foreground">
          {product.category}
        </span>
        <span>/</span>
        <span className="text-foreground line-clamp-1 max-w-[200px]">
          {product.name}
        </span>
      </nav>

      {/* Product detail */}
      <div className="grid md:grid-cols-2 gap-10 mb-12">
        {/* Image gallery */}
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discount && (
              <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground text-sm font-semibold">
                -{product.discount}% OFF
              </Badge>
            )}
            {product.isNew && !product.discount && (
              <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground text-sm font-semibold">
                New Arrival
              </Badge>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  type="button"
                  key={img}
                  onClick={() => setSelectedImage(i)}
                  className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    selectedImage === i
                      ? "border-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                  data-ocid={`product_detail.thumbnail.${i + 1}`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col">
          {/* Brand + Category */}
          <div className="flex items-center gap-2 mb-2">
            {product.brand && (
              <span className="text-sm font-medium text-primary">
                {product.brand}
              </span>
            )}
            <Badge variant="secondary" className="capitalize text-xs">
              {product.category}
            </Badge>
          </div>

          <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-3 leading-tight">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    n <= Math.round(avgRating)
                      ? "fill-primary text-primary"
                      : "text-muted-foreground"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-foreground">
              {avgRating.toFixed(1)}
            </span>
            <span className="text-sm text-muted-foreground">
              ({product.reviewCount} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-5">
            <span className="font-display font-bold text-3xl text-foreground">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
                <span className="text-sm font-semibold text-primary">
                  Save ${(product.originalPrice - product.price).toFixed(2)}
                </span>
              </>
            )}
          </div>

          <Separator className="mb-5" />

          {/* Stock & delivery */}
          <div className="flex flex-col gap-2 mb-5">
            <div className="flex items-center gap-2">
              <CheckCircle
                className={`w-4 h-4 ${
                  product.stock > 0 ? "text-primary" : "text-destructive"
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  product.stock > 5
                    ? "text-primary"
                    : product.stock > 0
                      ? "text-yellow-400"
                      : "text-destructive"
                }`}
              >
                {product.stock > 5
                  ? `In Stock (${product.stock} available)`
                  : product.stock > 0
                    ? `Low stock — only ${product.stock} left!`
                    : "Out of Stock"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Truck className="w-4 h-4 shrink-0" />
              Free shipping on orders over $75
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Undo2 className="w-4 h-4 shrink-0" />
              30-day hassle-free returns
            </div>
          </div>

          {/* Quantity selector */}
          <div className="flex items-center gap-4 mb-5">
            <span className="text-sm text-muted-foreground">Quantity</span>
            <div className="flex items-center border border-border rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setQty((n) => Math.max(1, n - 1))}
                disabled={qty <= 1}
                className="px-3 py-2 text-foreground hover:bg-muted transition-colors disabled:opacity-40"
                aria-label="Decrease quantity"
                data-ocid="product_detail.qty_decrease_button"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                className="px-4 py-2 text-sm font-medium text-foreground border-x border-border min-w-[3rem] text-center"
                data-ocid="product_detail.qty_display"
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((n) => Math.min(product.stock, n + 1))}
                disabled={qty >= product.stock}
                className="px-3 py-2 text-foreground hover:bg-muted transition-colors disabled:opacity-40"
                aria-label="Increase quantity"
                data-ocid="product_detail.qty_increase_button"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              size="lg"
              className="flex-1 font-display font-semibold text-base"
              onClick={handleAddToCart}
              disabled={addToCart.isPending || product.stock === 0}
              data-ocid="product_detail.add_to_cart_button"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {addToCart.isPending ? "Adding…" : "Add to Cart"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleWishlist}
              disabled={addToWishlist.isPending}
              aria-label="Add to wishlist"
              data-ocid="product_detail.wishlist_button"
            >
              <Heart className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-12" data-ocid="product_detail.tabs">
        <Tabs defaultValue="description">
          <TabsList className="w-full sm:w-auto mb-6 bg-muted/60">
            <TabsTrigger
              value="description"
              data-ocid="product_detail.description_tab"
            >
              Description
            </TabsTrigger>
            <TabsTrigger
              value="specifications"
              data-ocid="product_detail.specifications_tab"
            >
              Specifications
            </TabsTrigger>
            <TabsTrigger value="reviews" data-ocid="product_detail.reviews_tab">
              Reviews ({reviews?.length ?? 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description">
            <div className="bg-card border border-border rounded-xl p-6">
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="specifications">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <table className="w-full">
                <tbody>
                  {specifications.map((spec, i) => (
                    <tr
                      key={spec.label}
                      className={`${
                        i % 2 === 0 ? "bg-muted/30" : ""
                      } border-b border-border last:border-0`}
                    >
                      <td className="px-6 py-3 text-sm font-medium text-muted-foreground w-1/3 capitalize">
                        {spec.label}
                      </td>
                      <td className="px-6 py-3 text-sm text-foreground capitalize">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="reviews">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Reviews list */}
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="font-display font-semibold text-foreground mb-2">
                  Customer Reviews
                </h3>
                {reviewsLoading ? (
                  <div
                    className="space-y-3"
                    data-ocid="product_detail.reviews.loading_state"
                  >
                    {["r1", "r2"].map((k) => (
                      <Skeleton key={k} className="h-20 rounded-lg" />
                    ))}
                  </div>
                ) : !reviews || reviews.length === 0 ? (
                  <div
                    className="py-8 text-center"
                    data-ocid="product_detail.reviews.empty_state"
                  >
                    <Star className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground text-sm">
                      No reviews yet. Be the first to share your experience!
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {reviews.map((r) => (
                      <ReviewItem key={r.id} review={r} />
                    ))}
                  </div>
                )}
              </div>
              {/* Add review form */}
              <AddReviewForm productId={product.id} />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section data-ocid="product_detail.related_section">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-xl text-foreground">
              Related Products
            </h2>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-primary hover:text-primary"
            >
              <Link
                to="/products"
                search={{ category: product.category }}
                data-ocid="product_detail.view_all_link"
              >
                View all
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <RelatedCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
