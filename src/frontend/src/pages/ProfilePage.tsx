import { LoginPrompt } from "@/components/auth/LoginPrompt";
import { AddressForm } from "@/components/checkout/AddressForm";
import type { AddressFormData } from "@/components/checkout/AddressForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddresses,
  useDeleteAddress,
  useSaveAddress,
  useUpdateEmailSubscription,
  useUserProfile,
} from "@/hooks/useBackend";
import type { Address } from "@/types";
import { useAuth } from "@/utils/auth";
import {
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Address card row
// ---------------------------------------------------------------------------
function AddressCard({
  address,
  onEdit,
  onDelete,
  index,
}: {
  address: Address;
  onEdit: (a: Address) => void;
  onDelete: (id: string) => void;
  index: number;
}) {
  const deleteAddr = useDeleteAddress();

  const handleDelete = async () => {
    await deleteAddr.mutateAsync(address.id);
    onDelete(address.id);
  };

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-start gap-3 p-4 rounded-lg border border-border bg-background"
      data-ocid={`profile.address.item.${index}`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-sm text-foreground truncate">
            {address.fullName}
          </span>
          {address.isDefault && (
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 h-4 shrink-0"
            >
              Default
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground leading-snug">
          {address.addressLine1}
          {address.addressLine2 ? `, ${address.addressLine2}` : ""}
        </p>
        <p className="text-sm text-muted-foreground">
          {address.city}, {address.state} {address.postalCode}
        </p>
        <p className="text-sm text-muted-foreground">{address.country}</p>
        <p className="text-xs text-muted-foreground mt-1">{address.phone}</p>
      </div>
      <div className="flex gap-2 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 hover:bg-muted"
          onClick={() => onEdit(address)}
          aria-label="Edit address"
          data-ocid={`profile.address.edit_button.${index}`}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={handleDelete}
          disabled={deleteAddr.isPending}
          aria-label="Delete address"
          data-ocid={`profile.address.delete_button.${index}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function ProfilePage() {
  const { isLoggedIn, emailUser, logout } = useAuth();
  const { data: profile, isLoading: profileLoading } = useUserProfile();
  const { data: addresses = [], isLoading: addrLoading } = useAddresses();
  const saveAddress = useSaveAddress();
  const updateEmail = useUpdateEmailSubscription();

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [emailInput, setEmailInput] = useState("");

  if (!isLoggedIn) {
    return (
      <LoginPrompt
        title="Sign in to view your profile"
        description="Manage your addresses, email subscription, and account settings."
        ocidPrefix="profile"
      />
    );
  }

  const handleAddressSubmit = async (data: AddressFormData) => {
    try {
      await saveAddress.mutateAsync(
        editingAddress
          ? { ...data, isDefault: editingAddress.isDefault }
          : data,
      );
      toast.success(editingAddress ? "Address updated" : "Address added");
      setShowAddressForm(false);
      setEditingAddress(null);
    } catch {
      toast.error("Failed to save address. Please try again.");
    }
  };

  const handleEditAddress = (addr: Address) => {
    setEditingAddress(addr);
    setShowAddressForm(true);
  };

  const handleCancelAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddress(null);
  };

  const handleEmailSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    try {
      await updateEmail.mutateAsync({
        email: emailInput.trim(),
        subscribed: true,
      });
      toast.success("Email subscription updated!");
      setEmailInput("");
    } catch {
      toast.error("Failed to update subscription.");
    }
  };

  const handleEmailUnsubscribe = async () => {
    try {
      await updateEmail.mutateAsync({
        email: profile?.email ?? "",
        subscribed: false,
      });
      toast.success("Unsubscribed from email updates.");
    } catch {
      toast.error("Failed to unsubscribe.");
    }
  };

  return (
    <div
      className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6"
      data-ocid="profile_page"
    >
      <h1 className="font-display font-bold text-2xl text-foreground">
        My Profile
      </h1>

      {/* ------------------------------------------------------------------ */}
      {/* Account info */}
      {/* ------------------------------------------------------------------ */}
      <Card className="border-border" data-ocid="profile.identity_card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              {emailUser?.name && (
                <p className="text-sm font-medium text-foreground truncate">
                  {emailUser.name}
                </p>
              )}
              {emailUser?.email && (
                <p className="text-xs text-muted-foreground truncate">
                  {emailUser.email}
                </p>
              )}
              {profileLoading ? (
                <Skeleton className="h-4 w-40 mt-1" />
              ) : (
                <p className="text-xs text-muted-foreground">
                  Member since{" "}
                  {profile?.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                      })
                    : "recently"}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ------------------------------------------------------------------ */}
      {/* Saved addresses */}
      {/* ------------------------------------------------------------------ */}
      <Card className="border-border" data-ocid="profile.addresses_card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-display flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Saved Addresses
            </CardTitle>
            {!showAddressForm && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditingAddress(null);
                  setShowAddressForm(true);
                }}
                className="h-8 text-xs font-display gap-1.5"
                data-ocid="profile.add_address_button"
              >
                <Plus className="w-3.5 h-3.5" />
                Add New
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Inline form */}
          {showAddressForm && (
            <div
              className="rounded-lg border border-border bg-card p-4"
              data-ocid="profile.address_form_panel"
            >
              <p className="font-display text-sm font-semibold text-foreground mb-4">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </p>
              <AddressForm
                defaultValues={
                  editingAddress
                    ? {
                        fullName: editingAddress.fullName,
                        addressLine1: editingAddress.addressLine1,
                        addressLine2: editingAddress.addressLine2,
                        city: editingAddress.city,
                        state: editingAddress.state,
                        postalCode: editingAddress.postalCode,
                        country: editingAddress.country,
                        phone: editingAddress.phone,
                      }
                    : undefined
                }
                onSubmit={handleAddressSubmit}
                onCancel={handleCancelAddressForm}
                isLoading={saveAddress.isPending}
                submitLabel={editingAddress ? "Update Address" : "Save Address"}
              />
            </div>
          )}

          {/* List */}
          {addrLoading ? (
            <div
              className="space-y-2"
              data-ocid="profile.addresses_loading_state"
            >
              {["a1", "a2"].map((k) => (
                <Skeleton key={k} className="h-24 rounded-lg" />
              ))}
            </div>
          ) : addresses.length === 0 && !showAddressForm ? (
            <div
              className="flex flex-col items-center gap-2 py-8 text-center"
              data-ocid="profile.addresses_empty_state"
            >
              <MapPin className="w-8 h-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                No saved addresses yet.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowAddressForm(true)}
                className="mt-1 font-display text-xs gap-1.5"
                data-ocid="profile.add_first_address_button"
              >
                <Plus className="w-3.5 h-3.5" />
                Add your first address
              </Button>
            </div>
          ) : (
            addresses.map((addr, i) => (
              <AddressCard
                key={addr.id}
                address={addr}
                index={i + 1}
                onEdit={handleEditAddress}
                onDelete={() => {}}
              />
            ))
          )}
        </CardContent>
      </Card>

      {/* ------------------------------------------------------------------ */}
      {/* Email subscription */}
      {/* ------------------------------------------------------------------ */}
      <Card className="border-border" data-ocid="profile.email_card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary" />
            Email Subscription
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profileLoading ? (
            <Skeleton
              className="h-10 w-full"
              data-ocid="profile.email_loading_state"
            />
          ) : profile?.isEmailSubscribed && profile.email ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/15">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    Subscribed
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {profile.email}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-display"
                onClick={handleEmailUnsubscribe}
                disabled={updateEmail.isPending}
                data-ocid="profile.email_unsubscribe_button"
              >
                Unsubscribe
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Get notified about deals, new arrivals, and order updates.
              </p>
              <form
                onSubmit={handleEmailSubscribe}
                className="flex gap-2"
                data-ocid="profile.email_subscribe_form"
              >
                <Input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 h-9 text-sm"
                  required
                  data-ocid="profile.email_input"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={updateEmail.isPending}
                  className="h-9 font-display font-medium text-xs shrink-0"
                  data-ocid="profile.email_subscribe_button"
                >
                  {updateEmail.isPending ? "Saving…" : "Subscribe"}
                </Button>
              </form>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ------------------------------------------------------------------ */}
      {/* Account settings */}
      {/* ------------------------------------------------------------------ */}
      <Card className="border-border" data-ocid="profile.settings_card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display">
            Account Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                Sign out of ByteShop
              </p>
              <p className="text-xs text-muted-foreground">
                You'll need to sign back in with your email and password.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={logout}
              className="font-display font-medium text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive shrink-0 gap-2"
              data-ocid="profile.logout_button"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
