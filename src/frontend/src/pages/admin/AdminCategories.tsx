import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  type BackendCategory,
  useAdminCreateCategory,
  useAdminDeleteCategory,
  useAdminListCategories,
  useAdminUpdateCategory,
} from "@/hooks/useBackend";
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CategoryForm {
  name: string;
  description: string;
  imageUrl: string;
}

const EMPTY_FORM: CategoryForm = { name: "", description: "", imageUrl: "" };

export default function AdminCategories() {
  const { data: categories, isLoading } = useAdminListCategories();
  const createMutation = useAdminCreateCategory();
  const updateMutation = useAdminUpdateCategory();
  const deleteMutation = useAdminDeleteCategory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<bigint | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  function openCreate() {
    setEditId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(cat: BackendCategory) {
    setEditId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description,
      imageUrl: cat.imageUrl ?? "",
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      if (editId !== null) {
        await updateMutation.mutateAsync({
          id: editId,
          name: form.name,
          description: form.description,
          imageUrl: form.imageUrl || undefined,
        });
        toast.success("Category updated");
      } else {
        await createMutation.mutateAsync({
          name: form.name,
          description: form.description,
          imageUrl: form.imageUrl || undefined,
        });
        toast.success("Category created");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save category");
    }
  }

  async function handleDelete() {
    if (deleteId === null) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success("Category deleted");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete category");
    }
  }

  return (
    <AdminLayout title="Categories">
      <div className="p-4 sm:p-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-bold text-xl text-foreground">
              Categories
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manage product categories
            </p>
          </div>
          <Button
            onClick={openCreate}
            className="gap-2 rounded-full font-semibold"
            data-ocid="admin_categories.open_modal_button"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            Add Category
          </Button>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-3" data-ocid="admin_categories.loading_state">
            {[1, 2, 3].map((k) => (
              <Skeleton key={k} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : !categories || (categories as BackendCategory[]).length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="admin_categories.empty_state"
          >
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <FolderOpen
                className="w-6 h-6 text-muted-foreground"
                strokeWidth={1.5}
              />
            </div>
            <p className="text-foreground font-semibold mb-1">
              No categories yet
            </p>
            <p className="text-muted-foreground text-sm mb-4">
              Create your first product category
            </p>
            <Button
              onClick={openCreate}
              variant="outline"
              size="sm"
              className="gap-2 rounded-full"
            >
              <Plus className="w-4 h-4" /> Add Category
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {(categories as BackendCategory[]).map((cat, idx) => (
              <div
                key={String(cat.id)}
                className="flex items-center gap-4 bg-card border border-border rounded-xl px-4 py-3 hover:border-border/80 transition-smooth"
                data-ocid={`admin_categories.item.${idx + 1}`}
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FolderOpen
                    className="w-4 h-4 text-primary"
                    strokeWidth={1.5}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {cat.name}
                  </p>
                  {cat.description && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {cat.description}
                    </p>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className="rounded-full text-[10px] font-bold"
                >
                  ID {String(cat.id)}
                </Badge>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full hover:bg-muted"
                    onClick={() => openEdit(cat)}
                    aria-label="Edit category"
                    data-ocid={`admin_categories.edit_button.${idx + 1}`}
                  >
                    <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setDeleteId(cat.id)}
                    aria-label="Delete category"
                    data-ocid={`admin_categories.delete_button.${idx + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md" data-ocid="admin_categories.dialog">
          <DialogHeader>
            <DialogTitle className="font-display font-bold">
              {editId !== null ? "Edit Category" : "New Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Electronics"
                required
                data-ocid="admin_categories.name_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Short description..."
                rows={3}
                data-ocid="admin_categories.description_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-img">Image URL (optional)</Label>
              <Input
                id="cat-img"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, imageUrl: e.target.value }))
                }
                placeholder="https://..."
                data-ocid="admin_categories.image_input"
              />
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="rounded-full"
                data-ocid="admin_categories.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-full font-semibold"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-ocid="admin_categories.submit_button"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : editId !== null
                    ? "Save Changes"
                    : "Create Category"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <DialogContent
          className="max-w-sm"
          data-ocid="admin_categories.delete_dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display font-bold">
              Delete Category?
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This action cannot be undone. All products in this category may be
            affected.
          </p>
          <div className="flex gap-3 justify-end mt-4">
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setDeleteId(null)}
              data-ocid="admin_categories.delete_cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="rounded-full font-semibold"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
              data-ocid="admin_categories.delete_confirm_button"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
