import { HeroBanner } from "@/components/home/HeroBanner";
import { ProductCard } from "@/components/products/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories, useProducts } from "@/hooks/useBackend";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, string> = {
  electronics: "💻",
  clothing: "👗",
  "home-garden": "🏡",
  sports: "⚽",
  books: "📚",
};

const PERKS = [
  {
    id: "perk-1",
    icon: Truck,
    title: "Free Shipping",
    desc: "On all orders over $50",
  },
  {
    id: "perk-2",
    icon: ShieldCheck,
    title: "Secure Payment",
    desc: "100% secure payments",
  },
  {
    id: "perk-3",
    icon: Clock,
    title: "24/7 Support",
    desc: "Round-the-clock help",
  },
  {
    id: "perk-4",
    icon: RefreshCw,
    title: "Easy Returns",
    desc: "30-day hassle-free returns",
  },
];

export default function HomePage() {
  const productsQuery = useProducts();
  const categoriesQuery = useCategories();

  const allProducts = productsQuery.data ?? [];
  const featuredProducts = allProducts.filter((p) => p.isFeatured);
  // Show featured products if available; otherwise fall back to first 4 published products
  const displayProducts =
    featuredProducts.length > 0
      ? featuredProducts.slice(0, 4)
      : allProducts.slice(0, 4);

  return (
    <main
      className="flex flex-col gap-12 py-6 max-w-7xl mx-auto w-full px-4 md:px-6"
      data-ocid="home.page"
    >
      {/* Hero */}
      <HeroBanner />

      {/* Perks bar */}
      <section
        className="flex flex-wrap gap-3 justify-center"
        aria-label="Shopping perks"
        data-ocid="home.perks.section"
      >
        {PERKS.map((perk) => {
          const Icon = perk.icon;
          return (
            <div
              key={perk.id}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-sm font-medium text-foreground hover:border-primary/40 transition-smooth"
            >
              <Icon
                className="w-4 h-4 text-primary shrink-0"
                strokeWidth={1.5}
              />
              {perk.title}
            </div>
          );
        })}
      </section>

      {/* Category Pills */}
      <section
        aria-label="Browse by category"
        data-ocid="home.categories.section"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Shop by Category
          </h2>
          <Link
            to="/products"
            className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 transition-colors duration-200"
            data-ocid="home.categories.view_all_link"
          >
            All categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {categoriesQuery.isLoading ? (
          <div className="flex gap-3 flex-wrap">
            {["c1", "c2", "c3", "c4", "c5"].map((k) => (
              <Skeleton key={k} className="h-10 w-36 rounded-full" />
            ))}
          </div>
        ) : (
          <div
            className="flex gap-3 flex-wrap"
            data-ocid="home.categories.list"
          >
            {(categoriesQuery.data ?? []).map((cat, i) => (
              <Link
                key={cat.id}
                to="/products"
                search={{ category: cat.slug }}
                data-ocid={`home.categories.item.${i + 1}`}
              >
                <Badge
                  variant="secondary"
                  className="px-4 py-2 text-sm font-medium cursor-pointer hover:bg-primary hover:text-primary-foreground border border-border/60 hover:border-primary transition-smooth gap-2"
                >
                  <span role="img" aria-hidden="true">
                    {CATEGORY_ICONS[cat.slug] ?? "🏷️"}
                  </span>
                  {cat.name}
                  {cat.productCount !== undefined && (
                    <span className="text-xs opacity-60">
                      ({cat.productCount})
                    </span>
                  )}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section aria-label="Featured products" data-ocid="home.featured.section">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Featured Products
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Handpicked picks you’ll love
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-2 hover:border-primary/60 hover:text-primary transition-smooth"
            data-ocid="home.featured.view_all_button"
          >
            <Link to="/products">
              View all products <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        {productsQuery.isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["p1", "p2", "p3", "p4"].map((k) => (
              <div key={k} className="rounded-xl overflow-hidden">
                <Skeleton className="h-40 w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-8 w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="home.featured.empty_state"
          >
            <Package className="w-12 h-12 text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground">No featured products yet.</p>
          </div>
        ) : (
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
            data-ocid="home.featured.list"
          >
            {displayProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Promotional Banner */}
      <section
        aria-label="Promotional banner"
        data-ocid="home.promo.section"
        className="relative rounded-2xl overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.12_0.08_265)] via-[oklch(0.18_0.10_265)] to-[oklch(0.24_0.15_265)]" />
        <div className="absolute -top-8 -right-8 w-64 h-64 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 left-1/4 w-80 h-40 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 px-8 py-10">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary mb-2">
              <span className="w-5 h-px bg-current" />
              Exclusive Deal
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              Up to 30% Off Electronics
            </h2>
            <p className="text-muted-foreground text-sm max-w-md">
              Limited time offer on our top-selling electronics. Don’t miss out
              — deals expire soon.
            </p>
          </div>
          <div className="shrink-0">
            <Button
              asChild
              size="lg"
              className="font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/40 gap-2 transition-smooth"
              data-ocid="home.promo.cta_button"
            >
              <Link to="/products" search={{ category: "electronics" }}>
                Claim Deal <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
