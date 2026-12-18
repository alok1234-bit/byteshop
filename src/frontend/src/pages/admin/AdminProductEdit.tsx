import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  useCategories,
  useProduct,
  useUpdateProduct,
} from "@/hooks/useBackend";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Film,
  Image,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const CONDITION_OPTIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "refurbished", label: "Refurbished" },
  { value: "used", label: "Used" },
];

const SLOT_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"];

interface FormState {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  condition: string;
  brand: string;
  imageUrls: string[];
  mediaUrls: string[];
  isFeatured: boolean;
}

export default function AdminProductEdit() {
  const { id } = useParams({ from: "/admin/products/$id/edit" });
  const navigate = useNavigate();
  const { data: product, isLoading } = useProduct(id);
  const { data: categories } = useCategories();
  const updateProduct = useUpdateProduct();
  const [form, setForm] = useState<FormState | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const imageFileRef = useRef<HTMLInputElement>(null);
  const mediaFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (product && !form) {
      const raw = product as unknown as {
        condition?: string;
        mediaUrls?: string[];
        brand?: string;
        published?: boolean;
      };
      setForm({
        name: product.name,
        description: product.description,
        // price from hook is already in dollars (hook divides by 100)
        price: (product.price as number).toFixed(2),
        category: product.category,
        // stock from hook is already a number
        stock: String(product.stock),
        condition: raw.condition ?? "new",
        brand: raw.brand ?? "",
        imageUrls: product.images?.length ? product.images : [product.imageUrl],
        mediaUrls: raw.mediaUrls ?? [],
        isFeatured: product.isFeatured ?? false,
      });
    }
  }, [product, form]);

  function validate(): boolean {
    if (!form) return false;
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.price || Number.isNaN(Number.parseFloat(form.price)))
      e.price = "Valid price is required";
    if (!form.category) e.category = "Category is required";
    if (!form.stock || Number.isNaN(Number.parseInt(form.stock)))
      e.stock = "Valid stock quantity is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate() || !form) return;
    try {
      await updateProduct.mutateAsync({
        id,
        name: form.name,
        description: form.description,
        price: Number.parseFloat(form.price),
        category: form.category,
        stock: Number.parseInt(form.stock, 10) || 0,
        imageUrls: form.imageUrls.filter(Boolean),
        mediaUrls: form.mediaUrls.filter(Boolean),
        condition: form.condition,
        isFeatured: form.isFeatured,
        brand: form.brand.trim() || undefined,
        published: true,
      });
      toast.success("Product updated successfully");
      navigate({ to: "/admin/products" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Failed to update product: ${msg}`);
    }
  }

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function addImageUrl() {
    setForm((f) => (f ? { ...f, imageUrls: [...f.imageUrls, ""] } : f));
  }
  function updateImageUrl(idx: number, val: string) {
    setForm((f) => {
      if (!f) return f;
      const urls = [...f.imageUrls];
      urls[idx] = val;
      return { ...f, imageUrls: urls };
    });
  }
  function removeImageUrl(idx: number) {
    setForm((f) =>
      f ? { ...f, imageUrls: f.imageUrls.filter((_, i) => i !== idx) } : f,
    );
  }

  function addMediaUrl() {
    setForm((f) => (f ? { ...f, mediaUrls: [...f.mediaUrls, ""] } : f));
  }
  function updateMediaUrl(idx: number, val: string) {
    setForm((f) => {
      if (!f) return f;
      const urls = [...f.mediaUrls];
      urls[idx] = val;
      return { ...f, mediaUrls: urls };
    });
  }
  function removeMediaUrl(idx: number) {
    setForm((f) =>
      f ? { ...f, mediaUrls: f.mediaUrls.filter((_, i) => i !== idx) } : f,
    );
  }

  async function handleImageUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImage(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Upload failed");
        const data = (await res.json()) as { url: string };
        uploaded.push(data.url);
      }
      setForm((f) =>
        f
          ? { ...f, imageUrls: [...f.imageUrls.filter(Boolean), ...uploaded] }
          : f,
      );
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch {
      toast.error("Image upload failed. Add URL manually.");
    } finally {
      setUploadingImage(false);
      if (imageFileRef.current) imageFileRef.current.value = "";
    }
  }

  async function handleMediaUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Upload failed");
        const data = (await res.json()) as { url: string };
        uploaded.push(data.url);
      }
      setForm((f) =>
        f
          ? { ...f, mediaUrls: [...f.mediaUrls.filter(Boolean), ...uploaded] }
          : f,
      );
      toast.success(`${uploaded.length} media file(s) uploaded`);
    } catch {
      toast.error("Media upload failed. Add URL manually.");
    } finally {
      setUploadingMedia(false);
      if (mediaFileRef.current) mediaFileRef.current.value = "";
    }
  }

  if (isLoading || !form) {
    return (
      <AdminLayout title="Edit Product">
        <div
          className="px-4 sm:px-6 lg:px-8 py-6 max-w-2xl space-y-5"
          data-ocid="admin_product_edit.loading_state"
        >
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`Edit: ${product?.name ?? "Product"}`}>
      <div
        className="px-4 sm:px-6 lg:px-8 py-6"
        data-ocid="admin_product_edit_page"
      >
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>

        <div className="max-w-2xl space-y-5">
          {/* Basic Info */}
          <Card className="border-border">
            <CardContent className="p-6 space-y-4">
              <h2 className="font-display font-semibold text-foreground">
                Basic Information
              </h2>
              <div className="space-y-1.5">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  className="bg-muted/30 border-border"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  data-ocid="admin_product_edit.name_input"
                />
                {errors.name && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="admin_product_edit.name_field_error"
                  >
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="brand">Brand</Label>
                <Input
                  id="brand"
                  placeholder="e.g. Apple, Samsung, Nike"
                  className="bg-muted/30 border-border"
                  value={form.brand}
                  onChange={(e) => setField("brand", e.target.value)}
                  data-ocid="admin_product_edit.brand_input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="desc">Description</Label>
                <Textarea
                  id="desc"
                  rows={3}
                  className="bg-muted/30 border-border resize-none"
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  data-ocid="admin_product_edit.description_textarea"
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Inventory */}
          <Card className="border-border">
            <CardContent className="p-6 space-y-4">
              <h2 className="font-display font-semibold text-foreground">
                Pricing & Inventory
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="price">Price ($) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    className="bg-muted/30 border-border"
                    value={form.price}
                    onChange={(e) => setField("price", e.target.value)}
                    data-ocid="admin_product_edit.price_input"
                  />
                  {errors.price && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="admin_product_edit.price_field_error"
                    >
                      {errors.price}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="stock">Stock Qty *</Label>
                  <Input
                    id="stock"
                    type="number"
                    min="0"
                    className="bg-muted/30 border-border"
                    value={form.stock}
                    onChange={(e) => setField("stock", e.target.value)}
                    data-ocid="admin_product_edit.stock_input"
                  />
                  {errors.stock && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="admin_product_edit.stock_field_error"
                    >
                      {errors.stock}
                    </p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setField("category", v)}
                  >
                    <SelectTrigger
                      id="category"
                      className="bg-muted/30 border-border"
                      data-ocid="admin_product_edit.category_select"
                    >
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {(categories ?? []).map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="admin_product_edit.category_field_error"
                    >
                      {errors.category}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="condition">Condition</Label>
                  <Select
                    value={form.condition}
                    onValueChange={(v) => setField("condition", v)}
                  >
                    <SelectTrigger
                      id="condition"
                      className="bg-muted/30 border-border"
                      data-ocid="admin_product_edit.condition_select"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CONDITION_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          <Card className="border-border">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-foreground">
                  Product Images
                </h2>
                <div className="flex items-center gap-2">
                  <input
                    ref={imageFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => handleImageUpload(e.target.files)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => imageFileRef.current?.click()}
                    disabled={uploadingImage}
                    className="text-xs gap-1.5"
                    data-ocid="admin_product_edit.upload_image_button"
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addImageUrl}
                    className="text-xs gap-1.5"
                    data-ocid="admin_product_edit.add_image_button"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add URL
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                {form.imageUrls.map((url, idx) => (
                  <div
                    key={SLOT_KEYS[idx] ?? String(idx)}
                    className="flex items-center gap-2"
                  >
                    <div className="w-9 h-9 rounded-lg bg-muted border border-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {url ? (
                        <img
                          src={url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Image className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <Input
                      placeholder="https://example.com/image.jpg"
                      className="bg-muted/30 border-border flex-1"
                      value={url}
                      onChange={(e) => updateImageUrl(idx, e.target.value)}
                      data-ocid={`admin_product_edit.image_url_input.${idx + 1}`}
                    />
                    {form.imageUrls.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeImageUrl(idx)}
                        data-ocid={`admin_product_edit.remove_image_button.${idx + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Videos / Media */}
          <Card className="border-border">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-foreground">
                  Videos & Media
                </h2>
                <div className="flex items-center gap-2">
                  <input
                    ref={mediaFileRef}
                    type="file"
                    accept="video/mp4,video/webm"
                    multiple
                    className="hidden"
                    onChange={(e) => handleMediaUpload(e.target.files)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => mediaFileRef.current?.click()}
                    disabled={uploadingMedia}
                    className="text-xs gap-1.5"
                    data-ocid="admin_product_edit.upload_media_button"
                  >
                    {uploadingMedia ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addMediaUrl}
                    className="text-xs gap-1.5"
                    data-ocid="admin_product_edit.add_media_button"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add URL
                  </Button>
                </div>
              </div>
              {form.mediaUrls.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No media added. Upload mp4/webm files or paste URLs.
                </p>
              ) : (
                <div className="space-y-2">
                  {form.mediaUrls.map((url, idx) => (
                    <div
                      key={`m-${SLOT_KEYS[idx] ?? String(idx)}`}
                      className="flex items-center gap-2"
                    >
                      <div className="w-9 h-9 rounded-lg bg-muted border border-border flex items-center justify-center flex-shrink-0">
                        <Film className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <Input
                        placeholder="https://example.com/video.mp4"
                        className="bg-muted/30 border-border flex-1"
                        value={url}
                        onChange={(e) => updateMediaUrl(idx, e.target.value)}
                        data-ocid={`admin_product_edit.media_url_input.${idx + 1}`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeMediaUrl(idx)}
                        data-ocid={`admin_product_edit.remove_media_button.${idx + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Featured toggle */}
          <Card className="border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-foreground">
                    Featured Product
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Show in homepage featured section
                  </p>
                </div>
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => setField("isFeatured", v)}
                  data-ocid="admin_product_edit.featured_switch"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-end gap-3 pb-8">
            <Button variant="outline" asChild>
              <Link to="/admin/products">Cancel</Link>
            </Button>
            <Button
              onClick={handleSave}
              disabled={updateProduct.isPending}
              data-ocid="admin_product_edit.submit_button"
            >
              {updateProduct.isPending ? "Updating…" : "Update Product"}
            </Button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
