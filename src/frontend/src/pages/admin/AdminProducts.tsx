import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminListProducts, useDeleteProduct } from "@/hooks/useBackend";
import type { Product } from "@/types";
import { Link } from "@tanstack/react-router";
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { toast } from "sonner";

interface ProductRowProps {
  product: Product;
  index: number;
  onDelete: (p: Product) => void;
}

const ProductRow = memo(function ProductRow({
  product: p,
  index: i,
  onDelete,
}: ProductRowProps) {
  return (
    <TableRow
      className="border-border hover:bg-muted/20"
      data-ocid={`admin_products.item.${i + 1}`}
    >
      <TableCell className="pl-5 py-3">
        <div className="flex items-center gap-3">
          <img
            src={p.imageUrl || "/assets/images/placeholder.svg"}
            alt={p.name}
            className="w-10 h-10 rounded-lg object-cover bg-muted flex-shrink-0 border border-border"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/assets/images/placeholder.svg";
            }}
          />
          <div className="min-w-0">
            <p className="font-medium text-sm text-foreground truncate max-w-[160px]">
              {p.name}
            </p>
            {p.brand && (
              <p className="text-[11px] text-muted-foreground">{p.brand}</p>
            )}
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <Badge
          variant="outline"
          className="text-[10px] border-border capitalize"
        >
          {p.category}
        </Badge>
      </TableCell>
      <TableCell className="text-right font-mono text-sm">
        ${p.price.toFixed(2)}
      </TableCell>
      <TableCell className="text-right">
        <span
          className={`text-sm font-medium ${p.stock < 10 ? "text-destructive" : p.stock < 20 ? "text-primary" : "text-foreground"}`}
        >
          {p.stock}
        </span>
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${p.isFeatured ? "bg-primary/10 text-primary border-primary/20" : "bg-muted text-muted-foreground border-border"}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${p.isFeatured ? "bg-primary" : "bg-muted-foreground/50"}`}
          />
          {p.isFeatured ? "Featured" : "Standard"}
        </span>
      </TableCell>
      <TableCell className="text-right pr-5">
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            asChild
            data-ocid={`admin_products.edit_button.${i + 1}`}
          >
            <Link to="/admin/products/$id/edit" params={{ id: p.id }}>
              <Pencil className="w-3.5 h-3.5" />
            </Link>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(p)}
            data-ocid={`admin_products.delete_button.${i + 1}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
});

export default function AdminProducts() {
  const { data: products, isLoading } = useAdminListProducts();
  const deleteProduct = useDeleteProduct();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(
    () =>
      (products ?? []).filter(
        (p) =>
          !search ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, search],
  );

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteProduct.mutateAsync(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete product. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AdminLayout title="Products">
      <div
        className="px-4 sm:px-6 lg:px-8 py-6"
        data-ocid="admin_products_page"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search products…"
              className="pl-9 bg-muted/40 border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-ocid="admin_products.search_input"
            />
          </div>
          <Button asChild data-ocid="admin_products.add_button">
            <Link to="/admin/products/new">
              <Plus className="w-4 h-4 mr-1.5" /> Add Product
            </Link>
          </Button>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border overflow-hidden bg-card">
          {isLoading ? (
            <div
              className="p-5 space-y-3"
              data-ocid="admin_products.loading_state"
            >
              {["a", "b", "c", "d", "e"].map((k) => (
                <Skeleton key={k} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center py-20 text-muted-foreground"
              data-ocid="admin_products.empty_state"
            >
              <Package className="w-12 h-12 mb-3 opacity-40" />
              <p className="font-medium">No products found</p>
              <p className="text-xs mt-1">
                {search
                  ? "Try a different search term"
                  : "Add your first product"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border bg-muted/30 hover:bg-muted/30">
                  <TableHead className="pl-5 text-xs font-semibold text-muted-foreground py-3">
                    Product
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">
                    Category
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right">
                    Price
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right">
                    Stock
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right pr-5">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p, i) => (
                  <ProductRow
                    key={p.id}
                    product={p}
                    index={i}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        {!isLoading && (
          <p className="text-xs text-muted-foreground mt-3">
            {filtered.length} of {(products ?? []).length} products
          </p>
        )}
      </div>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent data-ocid="admin_products.delete_dialog">
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="admin_products.delete_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              data-ocid="admin_products.delete_dialog.confirm_button"
            >
              {isDeleting ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
