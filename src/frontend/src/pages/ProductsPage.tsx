import type {
  FilterState,
  SortOption,
} from "@/components/products/ProductFilterBar";
import { ProductFilterBar } from "@/components/products/ProductFilterBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories, useProducts } from "@/hooks/useBackend";
import type { Product } from "@/types";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Search, Star, X } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

const PAGE_SIZE = 12;

const SORT_LABEL: Record<SortOption, string> = {
  relevance: "Relevance",
  "price-asc": "Price ↑",
  "price-desc": "Price ↓",
  newest: "Newest",
  rating: "Top Rated",
};

const ProductCard = memo(function ProductCard({
  product,
  index,
}: { product: Product; index: number }) {
  return (
    <Link
      to="/products/$id"
      params={{ id: product.id }}
      className="group block"
      data-ocid={`products.item.${index + 1}`}
    >
      <Card className="overflow-hidden border-border hover:border-primary/60 transition-all duration-300 h-full hover:shadow-lg hover:shadow-primary/10">
        <div className="relative aspect-square bg-muted overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.discount && (
              <Badge className="bg-destructive text-destructive-foreground text-xs font-semibold">
                -{product.discount}%
              </Badge>
            )}
            {product.isNew && (
              <Badge className="bg-primary text-primary-foreground text-xs font-semibold">
                New
              </Badge>
            )}
          </div>
        </div>
        <CardContent className="p-3 flex flex-col gap-1.5">
          {product.brand && (
            <p className="text-xs text-muted-foreground truncate">
              {product.brand}
            </p>
          )}
          <h3 className="text-sm font-display font-medium text-foreground line-clamp-2 leading-snug">
            {product.name}
          </h3>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-primary text-primary" />
            <span className="text-xs font-medium text-foreground">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-xs text-muted-foreground">
              ({product.reviewCount})
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-display font-bold text-foreground">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          <p
            className={`text-xs font-medium mt-0.5 ${
              product.stock > 5
                ? "text-primary"
                : product.stock > 0
                  ? "text-yellow-400"
                  : "text-destructive"
            }`}
          >
            {product.stock > 5
              ? "In Stock"
              : product.stock > 0
                ? `Only ${product.stock} left`
                : "Out of Stock"}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
});

function ProductSkeletonGrid() {
  return (
    <div
      className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
      data-ocid="products.loading_state"
    >
      {["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((k) => (
        <div key={k} className="flex flex-col gap-2">
          <Skeleton className="aspect-square rounded-xl" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  const search = useSearch({ from: "/products" });
  const navigate = useNavigate();
  const [localSearch, setLocalSearch] = useState(search.search ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState<FilterState>({
    category: search.category,
    priceMin: "",
    priceMax: "",
    sort: "relevance",
  });

  // Sync category from URL
  useEffect(() => {
    setFilters((f) => ({ ...f, category: search.category }));
  }, [search.category]);

  // Sync search from URL
  useEffect(() => {
    setLocalSearch(search.search ?? "");
  }, [search.search]);

  const { data: allProducts, isLoading } = useProducts();
  const { data: _categories } = useCategories();

  // Debounced URL search param update
  const handleSearchChange = useCallback(
    (val: string) => {
      setLocalSearch(val);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        navigate({
          to: "/products",
          search: {
            search: val || undefined,
            category: filters.category,
          },
        });
        setPage(1);
      }, 300);
    },
    [navigate, filters.category],
  );

  const handleFiltersChange = useCallback(
    (next: FilterState) => {
      setFilters(next);
      setPage(1);
      navigate({
        to: "/products",
        search: {
          search: search.search,
          category: next.category,
        },
      });
    },
    [navigate, search.search],
  );

  // Client-side filter + sort
  const filtered = useMemo(() => {
    let list = allProducts ?? [];

    // Search
    const q = (search.search ?? "").toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.brand?.toLowerCase().includes(q) ?? false),
      );
    }

    // Category
    if (filters.category) {
      list = list.filter((p) => p.category === filters.category);
    }

    // Price
    const minP = filters.priceMin ? Number(filters.priceMin) : 0;
    const maxP = filters.priceMax
      ? Number(filters.priceMax)
      : Number.POSITIVE_INFINITY;
    list = list.filter((p) => p.price >= minP && p.price <= maxP);

    // Sort
    const sorted = [...list];
    if (filters.sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (filters.sort === "price-desc")
      sorted.sort((a, b) => b.price - a.price);
    else if (filters.sort === "rating")
      sorted.sort((a, b) => b.rating - a.rating);
    else if (filters.sort === "newest")
      sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

    return sorted;
  }, [allProducts, search.search, filters]);

  // Pagination
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(0, page * PAGE_SIZE);

  const activeFilterCount = [
    !!filters.category,
    !!filters.priceMin,
    !!filters.priceMax,
    filters.sort !== "relevance",
  ].filter(Boolean).length;

  const hasSearch = !!search.search || !!filters.category;

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      data-ocid="products_page"
    >
      {/* Page header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-1">
          {filters.category
            ? (_categories?.find((c) => c.slug === filters.category)?.name ??
              "Products")
            : "All Products"}
        </h1>
        <p className="text-muted-foreground text-sm">
          {isLoading ? "Loading…" : `${filtered.length} products found`}
          {filters.sort !== "relevance" && (
            <span className="ml-2 text-primary">
              · sorted by {SORT_LABEL[filters.sort]}
            </span>
          )}
        </p>
      </div>

      {/* Top bar: search + mobile filter trigger */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search products, brands…"
            value={localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9 bg-background border-input w-full"
            data-ocid="products.search_input"
          />
        </div>
        <ProductFilterBar
          filters={filters}
          onChange={handleFiltersChange}
          activeCount={activeFilterCount}
        />
        {hasSearch && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground hidden lg:flex"
            onClick={() => {
              setLocalSearch("");
              setFilters({
                category: undefined,
                priceMin: "",
                priceMax: "",
                sort: "relevance",
              });
              navigate({ to: "/products", search: {} });
            }}
            data-ocid="products.clear_button"
          >
            <X className="w-4 h-4 mr-1" /> Clear
          </Button>
        )}
      </div>

      {/* Main layout: sidebar + grid */}
      <div className="flex gap-8">
        {/* Sidebar (desktop only) */}
        <ProductFilterBar
          filters={filters}
          onChange={handleFiltersChange}
          activeCount={activeFilterCount}
        />

        {/* Products grid */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <ProductSkeletonGrid />
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-24 text-center"
              data-ocid="products.empty_state"
            >
              <span className="text-5xl mb-4">🔍</span>
              <h2 className="font-display font-semibold text-xl text-foreground mb-2">
                No products found
              </h2>
              <p className="text-muted-foreground mb-6 max-w-sm">
                Try adjusting your search or clearing filters.
              </p>
              <Button
                onClick={() => {
                  setLocalSearch("");
                  setFilters({
                    category: undefined,
                    priceMin: "",
                    priceMax: "",
                    sort: "relevance",
                  });
                  navigate({ to: "/products", search: {} });
                }}
                data-ocid="products.reset_button"
              >
                Clear All Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginated.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>

              {/* Load more */}
              {page < totalPages && (
                <div className="flex justify-center mt-10">
                  <Button
                    variant="outline"
                    size="lg"
                    className="px-10 font-display font-medium"
                    onClick={() => setPage((n) => n + 1)}
                    data-ocid="products.load_more_button"
                  >
                    Load More
                    <span className="text-muted-foreground ml-2 text-sm">
                      ({paginated.length}/{filtered.length})
                    </span>
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
