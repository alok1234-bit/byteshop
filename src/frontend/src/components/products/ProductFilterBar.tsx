import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCategories } from "@/hooks/useBackend";
import { Filter, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";

export type SortOption =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "rating";

export interface FilterState {
  category: string | undefined;
  priceMin: string;
  priceMax: string;
  sort: SortOption;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top Rated" },
];

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  activeCount: number;
}

function FilterContent({
  filters,
  onChange,
  onClose,
}: FilterBarProps & { onClose?: () => void }) {
  const { data: categories } = useCategories();

  const setField = <K extends keyof FilterState>(key: K, val: FilterState[K]) =>
    onChange({ ...filters, [key]: val });

  const clearAll = () => {
    onChange({
      category: undefined,
      priceMin: "",
      priceMax: "",
      sort: "relevance",
    });
    onClose?.();
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Sort */}
      <div>
        <Label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
          Sort By
        </Label>
        <Select
          value={filters.sort}
          onValueChange={(v) => setField("sort", v as SortOption)}
        >
          <SelectTrigger className="w-full" data-ocid="products.sort_select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Categories */}
      <div>
        <Label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
          Category
        </Label>
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={!filters.category ? "default" : "outline"}
            className="cursor-pointer select-none px-3 py-1 text-xs hover:bg-primary/20 transition-colors"
            onClick={() => setField("category", undefined)}
            data-ocid="products.category.all_tab"
          >
            All
          </Badge>
          {categories?.map((cat) => (
            <Badge
              key={cat.id}
              variant={filters.category === cat.slug ? "default" : "outline"}
              className="cursor-pointer select-none px-3 py-1 text-xs hover:bg-primary/20 transition-colors"
              onClick={() =>
                setField(
                  "category",
                  filters.category === cat.slug ? undefined : cat.slug,
                )
              }
              data-ocid={`products.category.${cat.slug}_tab`}
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <Label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
          Price Range
        </Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min $"
            min={0}
            value={filters.priceMin}
            onChange={(e) => setField("priceMin", e.target.value)}
            className="text-sm"
            data-ocid="products.price_min_input"
          />
          <span className="text-muted-foreground text-sm shrink-0">–</span>
          <Input
            type="number"
            placeholder="Max $"
            min={0}
            value={filters.priceMax}
            onChange={(e) => setField("priceMax", e.target.value)}
            className="text-sm"
            data-ocid="products.price_max_input"
          />
        </div>
      </div>

      {/* Clear */}
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground hover:text-foreground w-full justify-center"
        onClick={clearAll}
        data-ocid="products.clear_filters_button"
      >
        <X className="w-4 h-4 mr-1" /> Clear All Filters
      </Button>
    </div>
  );
}

export function ProductFilterBar(props: FilterBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-56 shrink-0">
        <div className="sticky top-24 bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="font-display font-semibold text-sm text-foreground">
              Filters
            </span>
            {props.activeCount > 0 && (
              <Badge variant="default" className="text-xs px-2 py-0.5">
                {props.activeCount}
              </Badge>
            )}
          </div>
          <FilterContent {...props} />
        </div>
      </aside>

      {/* Mobile trigger */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden flex items-center gap-2"
            data-ocid="products.filter_button"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <Filter className="w-4 h-4" />
            Filters
            {props.activeCount > 0 && (
              <Badge className="ml-1 text-xs px-1.5 py-0">
                {props.activeCount}
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 bg-card">
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display">Filters & Sort</SheetTitle>
          </SheetHeader>
          <FilterContent {...props} onClose={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
