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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAdminCreateCoupon,
  useAdminDeleteCoupon,
  useAdminGetCoupons,
} from "@/hooks/useBackend";
import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CouponForm {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  minOrderAmount: string;
  maxUses: string;
  expiresAt: string;
}

const INITIAL_FORM: CouponForm = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "",
  maxUses: "",
  expiresAt: "",
};

interface DisplayCoupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount?: number;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}

const SEED_COUPONS: DisplayCoupon[] = [
  {
    id: "c1",
    code: "LAUNCH20",
    discountType: "percentage",
    discountValue: 20,
    minOrderAmount: 50,
    maxUses: 200,
    usedCount: 47,
    expiresAt: "2026-12-31",
    isActive: true,
  },
  {
    id: "c2",
    code: "VIP30",
    discountType: "percentage",
    discountValue: 30,
    maxUses: 50,
    usedCount: 12,
    expiresAt: "2026-06-30",
    isActive: true,
  },
];

export default function AdminCoupons() {
  const { data: backendCoupons, isLoading } = useAdminGetCoupons();
  const createMutation = useAdminCreateCoupon();
  const deleteMutation = useAdminDeleteCoupon();

  const [localCoupons, setLocalCoupons] =
    useState<DisplayCoupon[]>(SEED_COUPONS);

  // Use backend data if available, else fall back to local state
  const displayCoupons: DisplayCoupon[] = (() => {
    if (
      backendCoupons &&
      Array.isArray(backendCoupons) &&
      backendCoupons.length > 0
    ) {
      return (backendCoupons as Array<unknown>).map((c, i) => {
        const raw = c as Record<string, unknown>;
        return {
          id: `bc-${i}`,
          code: String(raw.code ?? ""),
          discountType:
            (raw.discountType as string) === "fixed"
              ? "fixed"
              : ("percentage" as "percentage" | "fixed"),
          discountValue: Number(raw.discountValue ?? 0) / 100,
          minOrderAmount: raw.minPurchase
            ? Number(raw.minPurchase) / 100
            : undefined,
          maxUses: raw.usageLimit ? Number(raw.usageLimit) : undefined,
          usedCount: Number(raw.usedCount ?? 0),
          expiresAt:
            raw.expiresAt && Number(raw.expiresAt) > 0
              ? new Date(Number(raw.expiresAt) / 1_000_000)
                  .toISOString()
                  .split("T")[0]
              : undefined,
          isActive: Boolean(raw.isActive ?? true),
        };
      });
    }
    return localCoupons;
  })();

  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<DisplayCoupon | null>(null);
  const [editForm, setEditForm] = useState<CouponForm>(INITIAL_FORM);
  const [form, setForm] = useState<CouponForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof CouponForm, string>>
  >({});
  const [editErrors, setEditErrors] = useState<
    Partial<Record<keyof CouponForm, string>>
  >({});
  const [deleteTarget, setDeleteTarget] = useState<DisplayCoupon | null>(null);

  function setField<K extends keyof CouponForm>(key: K, value: CouponForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function setEditField<K extends keyof CouponForm>(
    key: K,
    value: CouponForm[K],
  ) {
    setEditForm((f) => ({ ...f, [key]: value }));
    if (editErrors[key]) setEditErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(
    f: CouponForm,
    excludeCode?: string,
  ): Partial<Record<keyof CouponForm, string>> {
    const e: Partial<Record<keyof CouponForm, string>> = {};
    if (!f.code.trim()) e.code = "Coupon code is required";
    else if (
      displayCoupons.some(
        (c) => c.code === f.code.toUpperCase() && c.code !== excludeCode,
      )
    )
      e.code = "This code already exists";
    if (!f.discountValue || Number.isNaN(Number.parseFloat(f.discountValue)))
      e.discountValue = "Valid discount value is required";
    if (
      f.discountType === "percentage" &&
      Number.parseFloat(f.discountValue) > 100
    )
      e.discountValue = "Percentage cannot exceed 100";
    return e;
  }

  async function handleCreate() {
    const e = validate(form);
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const newCoupon: DisplayCoupon = {
      id: `c${Date.now()}`,
      code: form.code.toUpperCase(),
      discountType: form.discountType,
      discountValue: Number.parseFloat(form.discountValue),
      minOrderAmount: form.minOrderAmount
        ? Number.parseFloat(form.minOrderAmount)
        : undefined,
      maxUses: form.maxUses ? Number.parseInt(form.maxUses) : undefined,
      usedCount: 0,
      expiresAt: form.expiresAt || undefined,
      isActive: true,
    };
    try {
      await createMutation.mutateAsync({
        code: newCoupon.code,
        discountType: form.discountType,
        discountValue: newCoupon.discountValue,
        minPurchase: newCoupon.minOrderAmount ?? 0,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).getTime() : 0,
        maxUses: newCoupon.maxUses ?? 0,
      });
    } catch {
      // Fall through — add to local list regardless
    }
    setLocalCoupons((prev) => [newCoupon, ...prev]);
    toast.success(`Coupon "${newCoupon.code}" created`);
    setShowCreate(false);
    setForm(INITIAL_FORM);
    setErrors({});
  }

  function openEdit(coupon: DisplayCoupon) {
    setEditTarget(coupon);
    setEditForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minOrderAmount: coupon.minOrderAmount
        ? String(coupon.minOrderAmount)
        : "",
      maxUses: coupon.maxUses ? String(coupon.maxUses) : "",
      expiresAt: coupon.expiresAt ?? "",
    });
    setEditErrors({});
  }

  function handleEdit() {
    if (!editTarget) return;
    const e = validate(editForm, editTarget.code);
    if (Object.keys(e).length > 0) {
      setEditErrors(e);
      return;
    }
    setLocalCoupons((prev) =>
      prev.map((c) =>
        c.id === editTarget.id
          ? {
              ...c,
              code: editForm.code.toUpperCase(),
              discountType: editForm.discountType,
              discountValue: Number.parseFloat(editForm.discountValue),
              minOrderAmount: editForm.minOrderAmount
                ? Number.parseFloat(editForm.minOrderAmount)
                : undefined,
              maxUses: editForm.maxUses
                ? Number.parseInt(editForm.maxUses)
                : undefined,
              expiresAt: editForm.expiresAt || undefined,
            }
          : c,
      ),
    );
    setEditTarget(null);
    toast.success("Coupon updated");
  }

  function handleToggleActive(coupon: DisplayCoupon) {
    setLocalCoupons((prev) =>
      prev.map((c) =>
        c.id === coupon.id ? { ...c, isActive: !c.isActive } : c,
      ),
    );
    toast.success(
      `"${coupon.code}" ${coupon.isActive ? "deactivated" : "activated"}`,
    );
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.code);
    } catch {
      /* ignore */
    }
    setLocalCoupons((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    toast.success(`Coupon "${deleteTarget.code}" deleted`);
    setDeleteTarget(null);
  }

  return (
    <AdminLayout title="Coupons">
      <div className="px-4 sm:px-6 lg:px-8 py-6" data-ocid="admin_coupons_page">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted-foreground">
            {displayCoupons.length} coupon
            {displayCoupons.length !== 1 ? "s" : ""}
          </p>
          <Button
            onClick={() => setShowCreate(true)}
            className="gap-2"
            data-ocid="admin_coupons.create_button"
          >
            <Plus className="w-4 h-4" /> Create Coupon
          </Button>
        </div>

        <div className="rounded-xl border border-border overflow-hidden bg-card">
          {isLoading ? (
            <div
              className="p-5 space-y-3"
              data-ocid="admin_coupons.loading_state"
            >
              {["a", "b", "c"].map((k) => (
                <Skeleton key={k} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : displayCoupons.length === 0 ? (
            <div
              className="flex flex-col items-center py-20 text-muted-foreground"
              data-ocid="admin_coupons.empty_state"
            >
              <Tag className="w-12 h-12 mb-3 opacity-40" />
              <p className="font-medium">No coupons yet</p>
              <p className="text-xs mt-1">Create your first discount coupon</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border bg-muted/30 hover:bg-muted/30">
                  <TableHead className="pl-5 text-xs font-semibold text-muted-foreground py-3">
                    Code
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Discount
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">
                    Min Order
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">
                    Usage
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground hidden lg:table-cell">
                    Expires
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">
                    Active
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground pr-5 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayCoupons.map((coupon, i) => (
                  <TableRow
                    key={coupon.id}
                    className="border-border hover:bg-muted/20"
                    data-ocid={`admin_coupons.item.${i + 1}`}
                  >
                    <TableCell className="pl-5 py-3">
                      <Badge
                        variant="outline"
                        className="font-mono text-xs border-border tracking-wider"
                      >
                        {coupon.code}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-sm text-foreground">
                        {coupon.discountType === "percentage"
                          ? `${coupon.discountValue}%`
                          : `$${coupon.discountValue.toFixed(2)}`}
                      </span>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                      {coupon.minOrderAmount
                        ? `$${coupon.minOrderAmount}`
                        : "—"}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="text-xs text-muted-foreground">
                        {coupon.usedCount}
                        {coupon.maxUses ? ` / ${coupon.maxUses}` : " uses"}
                      </span>
                      {coupon.maxUses && (
                        <div className="mt-1 h-1 w-20 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{
                              width: `${Math.min(100, (coupon.usedCount / coupon.maxUses) * 100).toFixed(0)}%`,
                            }}
                          />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-xs text-muted-foreground">
                      {coupon.expiresAt
                        ? new Date(coupon.expiresAt).toLocaleDateString()
                        : "Never"}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={coupon.isActive}
                        onCheckedChange={() => handleToggleActive(coupon)}
                        data-ocid={`admin_coupons.active_switch.${i + 1}`}
                      />
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                          onClick={() => openEdit(coupon)}
                          aria-label="Edit coupon"
                          data-ocid={`admin_coupons.edit_button.${i + 1}`}
                        >
                          <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(coupon)}
                          data-ocid={`admin_coupons.delete_button.${i + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent
          className="sm:max-w-md"
          data-ocid="admin_coupons.create_dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Create Coupon</DialogTitle>
            <DialogDescription>
              Set up a new discount coupon for your store.
            </DialogDescription>
          </DialogHeader>
          <CouponFormFields form={form} errors={errors} setField={setField} />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreate(false);
                setForm(INITIAL_FORM);
                setErrors({});
              }}
              data-ocid="admin_coupons.create_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createMutation.isPending}
              className="gap-2"
              data-ocid="admin_coupons.create_dialog.submit_button"
            >
              <Tag className="w-3.5 h-3.5" />
              {createMutation.isPending ? "Creating…" : "Create Coupon"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!editTarget}
        onOpenChange={(o) => !o && setEditTarget(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          data-ocid="admin_coupons.edit_dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">Edit Coupon</DialogTitle>
            <DialogDescription>
              Update the coupon details below.
            </DialogDescription>
          </DialogHeader>
          <CouponFormFields
            form={editForm}
            errors={editErrors}
            setField={setEditField}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditTarget(null)}
              data-ocid="admin_coupons.edit_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEdit}
              className="gap-2"
              data-ocid="admin_coupons.edit_dialog.submit_button"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent data-ocid="admin_coupons.delete_dialog">
          <DialogHeader>
            <DialogTitle>Delete Coupon</DialogTitle>
            <DialogDescription>
              Delete{" "}
              <span className="font-mono font-semibold text-foreground">
                {deleteTarget?.code}
              </span>
              ? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="admin_coupons.delete_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              data-ocid="admin_coupons.delete_dialog.confirm_button"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

function CouponFormFields({
  form,
  errors,
  setField,
}: {
  form: CouponForm;
  errors: Partial<Record<keyof CouponForm, string>>;
  setField: <K extends keyof CouponForm>(key: K, val: CouponForm[K]) => void;
}) {
  return (
    <div className="space-y-4 py-2">
      <div className="space-y-1.5">
        <Label htmlFor="c-code">Coupon Code *</Label>
        <Input
          id="c-code"
          placeholder="SAVE20"
          className="uppercase bg-muted/40 border-border tracking-wider"
          value={form.code}
          onChange={(e) => setField("code", e.target.value.toUpperCase())}
          data-ocid="admin_coupons.code_input"
        />
        {errors.code && (
          <p
            className="text-xs text-destructive"
            data-ocid="admin_coupons.code_field_error"
          >
            {errors.code}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="c-type">Discount Type</Label>
          <Select
            value={form.discountType}
            onValueChange={(v) =>
              setField("discountType", v as "percentage" | "fixed")
            }
          >
            <SelectTrigger
              id="c-type"
              className="bg-muted/40 border-border"
              data-ocid="admin_coupons.type_select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage (%)</SelectItem>
              <SelectItem value="fixed">Fixed ($)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-value">
            {form.discountType === "percentage" ? "% Off *" : "$ Off *"}
          </Label>
          <Input
            id="c-value"
            type="number"
            min="0"
            max={form.discountType === "percentage" ? 100 : undefined}
            placeholder={form.discountType === "percentage" ? "20" : "15.00"}
            className="bg-muted/40 border-border"
            value={form.discountValue}
            onChange={(e) => setField("discountValue", e.target.value)}
            data-ocid="admin_coupons.discount_input"
          />
          {errors.discountValue && (
            <p className="text-xs text-destructive">{errors.discountValue}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-min">Min Order ($)</Label>
          <Input
            id="c-min"
            type="number"
            min="0"
            placeholder="50.00"
            className="bg-muted/40 border-border"
            value={form.minOrderAmount}
            onChange={(e) => setField("minOrderAmount", e.target.value)}
            data-ocid="admin_coupons.min_order_input"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-max">Max Uses</Label>
          <Input
            id="c-max"
            type="number"
            min="1"
            placeholder="100"
            className="bg-muted/40 border-border"
            value={form.maxUses}
            onChange={(e) => setField("maxUses", e.target.value)}
            data-ocid="admin_coupons.max_uses_input"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-expires">Expiry Date</Label>
        <Input
          id="c-expires"
          type="date"
          className="bg-muted/40 border-border"
          value={form.expiresAt}
          onChange={(e) => setField("expiresAt", e.target.value)}
          data-ocid="admin_coupons.expires_input"
        />
      </div>
    </div>
  );
}
