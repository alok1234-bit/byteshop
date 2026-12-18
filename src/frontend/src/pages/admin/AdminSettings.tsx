import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  type SiteSettingsForm,
  useGetSiteSettings,
  useUpdateSiteSettings,
} from "@/hooks/useBackend";
import {
  Building2,
  Facebook,
  Globe,
  Instagram,
  Mail,
  Phone,
  Save,
  Twitter,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const EMPTY: SiteSettingsForm = {
  siteName: "",
  siteDescription: "",
  contactEmail: "",
  contactPhone: "",
  businessAddress: "",
  twitter: "",
  instagram: "",
  facebook: "",
};

export default function AdminSettings() {
  const { data: settings, isLoading } = useGetSiteSettings();
  const updateSettings = useUpdateSiteSettings();
  const [form, setForm] = useState<SiteSettingsForm>(EMPTY);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm(settings);
      setDirty(false);
    }
  }, [settings]);

  function setField(key: keyof SiteSettingsForm, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  }

  async function handleSave() {
    try {
      await updateSettings.mutateAsync(form);
      toast.success("Site settings saved successfully");
      setDirty(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save settings",
      );
    }
  }

  return (
    <AdminLayout title="Site Settings">
      <div
        className="px-4 sm:px-6 lg:px-8 py-6"
        data-ocid="admin_settings_page"
      >
        {isLoading ? (
          <div className="max-w-2xl space-y-5">
            <Skeleton className="h-56 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        ) : (
          <div className="max-w-2xl space-y-5">
            {/* General */}
            <Card className="border-border">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-semibold text-foreground">
                    General
                  </h2>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input
                    id="siteName"
                    placeholder="ByteShop"
                    className="bg-muted/30 border-border"
                    value={form.siteName}
                    onChange={(e) => setField("siteName", e.target.value)}
                    data-ocid="admin_settings.site_name_input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="siteDesc">Site Description</Label>
                  <Textarea
                    id="siteDesc"
                    placeholder="Your one-stop shop for premium tech and lifestyle products."
                    rows={3}
                    className="bg-muted/30 border-border resize-none"
                    value={form.siteDescription}
                    onChange={(e) =>
                      setField("siteDescription", e.target.value)
                    }
                    data-ocid="admin_settings.site_description_textarea"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact */}
            <Card className="border-border">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-semibold text-foreground">
                    Contact Details
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">
                      <span className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        Contact Email
                      </span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="hello@byteshop.com"
                      className="bg-muted/30 border-border"
                      value={form.contactEmail}
                      onChange={(e) => setField("contactEmail", e.target.value)}
                      data-ocid="admin_settings.contact_email_input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        Contact Phone
                      </span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      className="bg-muted/30 border-border"
                      value={form.contactPhone}
                      onChange={(e) => setField("contactPhone", e.target.value)}
                      data-ocid="admin_settings.contact_phone_input"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="address">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      Business Address
                    </span>
                  </Label>
                  <Textarea
                    id="address"
                    placeholder="123 Commerce St, Tech City, TC 10001, USA"
                    rows={2}
                    className="bg-muted/30 border-border resize-none"
                    value={form.businessAddress}
                    onChange={(e) =>
                      setField("businessAddress", e.target.value)
                    }
                    data-ocid="admin_settings.business_address_textarea"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Social Links */}
            <Card className="border-border">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <Twitter className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-semibold text-foreground">
                    Social Links
                  </h2>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="twitter">
                      <span className="flex items-center gap-1.5">
                        <Twitter className="w-3.5 h-3.5" />
                        Twitter / X
                      </span>
                    </Label>
                    <Input
                      id="twitter"
                      placeholder="https://twitter.com/byteshop"
                      className="bg-muted/30 border-border"
                      value={form.twitter}
                      onChange={(e) => setField("twitter", e.target.value)}
                      data-ocid="admin_settings.twitter_input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="instagram">
                      <span className="flex items-center gap-1.5">
                        <Instagram className="w-3.5 h-3.5" />
                        Instagram
                      </span>
                    </Label>
                    <Input
                      id="instagram"
                      placeholder="https://instagram.com/byteshop"
                      className="bg-muted/30 border-border"
                      value={form.instagram}
                      onChange={(e) => setField("instagram", e.target.value)}
                      data-ocid="admin_settings.instagram_input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="facebook">
                      <span className="flex items-center gap-1.5">
                        <Facebook className="w-3.5 h-3.5" />
                        Facebook
                      </span>
                    </Label>
                    <Input
                      id="facebook"
                      placeholder="https://facebook.com/byteshop"
                      className="bg-muted/30 border-border"
                      value={form.facebook}
                      onChange={(e) => setField("facebook", e.target.value)}
                      data-ocid="admin_settings.facebook_input"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-end gap-3 pb-8">
              <Button
                onClick={handleSave}
                disabled={!dirty || updateSettings.isPending}
                className="gap-2"
                data-ocid="admin_settings.save_button"
              >
                {updateSettings.isPending ? (
                  <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {updateSettings.isPending ? "Saving…" : "Save Settings"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
