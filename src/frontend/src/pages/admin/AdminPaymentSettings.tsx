import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  type PaymentConfigForm,
  useGetPaymentConfig,
  useSetPaymentConfig,
} from "@/hooks/useBackend";
import {
  AlertTriangle,
  Building,
  CreditCard,
  Eye,
  EyeOff,
  Key,
  Save,
  Smartphone,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const EMPTY: PaymentConfigForm = {
  razorpayKeyId: "",
  razorpayKeySecret: "",
  webhookSecret: "",
  enableUpi: true,
  enableBankTransfer: true,
  enableCard: true,
  isLive: false,
};

export default function AdminPaymentSettings() {
  const { data: config, isLoading } = useGetPaymentConfig();
  const setPaymentConfig = useSetPaymentConfig();
  const [form, setForm] = useState<PaymentConfigForm>(EMPTY);
  const [dirty, setDirty] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showWebhook, setShowWebhook] = useState(false);

  useEffect(() => {
    if (config) {
      setForm(config);
      setDirty(false);
    }
  }, [config]);

  function setField<K extends keyof PaymentConfigForm>(
    key: K,
    value: PaymentConfigForm[K],
  ) {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  }

  async function handleSave() {
    try {
      await setPaymentConfig.mutateAsync(form);
      toast.success("Payment settings saved successfully");
      setDirty(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save payment settings",
      );
    }
  }

  return (
    <AdminLayout title="Payment Settings">
      <div
        className="px-4 sm:px-6 lg:px-8 py-6"
        data-ocid="admin_payment_settings_page"
      >
        {isLoading ? (
          <div className="max-w-2xl space-y-5">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-56 rounded-xl" />
          </div>
        ) : (
          <div className="max-w-2xl space-y-5">
            {/* Security warning */}
            <div className="flex items-start gap-3 p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/5">
              <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-400">
                  Sensitive credentials
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Razorpay keys and webhook secrets are stored securely. Never
                  share them publicly. Use <strong>test keys</strong> until
                  you're ready to go live.
                </p>
              </div>
            </div>

            {/* Razorpay Keys */}
            <Card className="border-border">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <Key className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-semibold text-foreground">
                    Razorpay API Keys
                  </h2>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rzpKeyId">Key ID</Label>
                  <Input
                    id="rzpKeyId"
                    placeholder="rzp_test_xxxxxxxxxxxxx"
                    className="bg-muted/30 border-border font-mono text-sm"
                    value={form.razorpayKeyId}
                    onChange={(e) => setField("razorpayKeyId", e.target.value)}
                    data-ocid="admin_payment_settings.key_id_input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rzpKeySecret">Key Secret</Label>
                  <div className="relative">
                    <Input
                      id="rzpKeySecret"
                      type={showSecret ? "text" : "password"}
                      placeholder="●●●●●●●●●●●●●●●●"
                      className="bg-muted/30 border-border font-mono text-sm pr-10"
                      value={form.razorpayKeySecret}
                      onChange={(e) =>
                        setField("razorpayKeySecret", e.target.value)
                      }
                      data-ocid="admin_payment_settings.key_secret_input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showSecret ? "Hide secret" : "Show secret"}
                    >
                      {showSecret ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="webhookSecret">Webhook Secret</Label>
                  <div className="relative">
                    <Input
                      id="webhookSecret"
                      type={showWebhook ? "text" : "password"}
                      placeholder="●●●●●●●●●●●●●●●●"
                      className="bg-muted/30 border-border font-mono text-sm pr-10"
                      value={form.webhookSecret}
                      onChange={(e) =>
                        setField("webhookSecret", e.target.value)
                      }
                      data-ocid="admin_payment_settings.webhook_secret_input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowWebhook((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={
                        showWebhook
                          ? "Hide webhook secret"
                          : "Show webhook secret"
                      }
                    >
                      {showWebhook ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods */}
            <Card className="border-border">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <CreditCard className="w-4 h-4 text-primary" />
                  <h2 className="font-display font-semibold text-foreground">
                    Payment Methods
                  </h2>
                </div>
                <div className="space-y-3 divide-y divide-border">
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <Smartphone className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          UPI
                        </p>
                        <p className="text-xs text-muted-foreground">
                          GPay, PhonePe, Paytm, etc.
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={form.enableUpi}
                      onCheckedChange={(v) => setField("enableUpi", v)}
                      data-ocid="admin_payment_settings.enable_upi_switch"
                    />
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <Building className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Bank Transfer / NEFT
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Net banking and IMPS/NEFT
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={form.enableBankTransfer}
                      onCheckedChange={(v) => setField("enableBankTransfer", v)}
                      data-ocid="admin_payment_settings.enable_bank_switch"
                    />
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <CreditCard className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Credit / Debit Card
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Visa, Mastercard, RuPay
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={form.enableCard}
                      onCheckedChange={(v) => setField("enableCard", v)}
                      data-ocid="admin_payment_settings.enable_card_switch"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live Mode */}
            <Card className="border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        form.isLive
                          ? "bg-green-500/10 border border-green-500/30"
                          : "bg-muted"
                      }`}
                    >
                      <Zap
                        className={`w-4 h-4 ${form.isLive ? "text-green-400" : "text-muted-foreground"}`}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Live Mode
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {form.isLive
                          ? "⚠️ Real payments are active — use production keys"
                          : "Test mode — no real charges"}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={form.isLive}
                    onCheckedChange={(v) => setField("isLive", v)}
                    data-ocid="admin_payment_settings.live_mode_switch"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-end gap-3 pb-8">
              <Button
                onClick={handleSave}
                disabled={!dirty || setPaymentConfig.isPending}
                className="gap-2"
                data-ocid="admin_payment_settings.save_button"
              >
                {setPaymentConfig.isPending ? (
                  <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {setPaymentConfig.isPending
                  ? "Saving…"
                  : "Save Payment Settings"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
