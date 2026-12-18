import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useVerifyAdminCredentials } from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import { saveAdminSession, verifyAdminUsernamePassword } from "@/utils/auth";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, KeyRound, Lock, Shield, User } from "lucide-react";
import { useState } from "react";

export default function AdminLoginPage() {
  const { setAdminAuthenticated } = useStore();
  const navigate = useNavigate();
  const verifyCredentials = useVerifyAdminCredentials();

  // --- Username + Password state ---
  const [upwUsername, setUpwUsername] = useState("");
  const [upwPassword, setUpwPassword] = useState("");
  const [upwError, setUpwError] = useState("");
  const [upwSubmitting, setUpwSubmitting] = useState(false);

  async function handleUpwSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!upwUsername.trim() || !upwPassword) {
      setUpwError("Please enter username and password.");
      return;
    }
    setUpwSubmitting(true);
    setUpwError("");

    // Try local credential check first (always works for ALOK/Alok@1234)
    const localOk = verifyAdminUsernamePassword(
      upwUsername.trim(),
      upwPassword,
    );
    if (localOk) {
      setAdminAuthenticated(true);
      navigate({ to: "/admin" });
      setUpwSubmitting(false);
      return;
    }

    // Fallback: try backend verification
    try {
      const result = await verifyCredentials.mutateAsync({
        username: upwUsername.trim(),
        password: upwPassword,
      });
      // result is the session token string on success
      saveAdminSession(result, upwUsername.trim());
      setAdminAuthenticated(true);
      navigate({ to: "/admin" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setUpwError(
        msg.includes("Backend not connected")
          ? "Invalid username or password."
          : "Invalid username or password.",
      );
    } finally {
      setUpwSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center px-4"
      data-ocid="admin_login.page"
    >
      <div className="relative w-full max-w-sm">
        {/* Header icon + title */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
            <Shield className="w-7 h-7 text-primary" strokeWidth={1.5} />
          </div>
          <h1 className="font-display font-bold text-2xl text-foreground text-center">
            Admin Access
          </h1>
          <p className="text-muted-foreground text-sm text-center mt-1">
            Sign in to access the admin panel
          </p>
        </div>

        {/* Credentials card */}
        <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-8">
            <form
              onSubmit={handleUpwSubmit}
              className="space-y-4"
              data-ocid="admin_login.credentials_form"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-username"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  Username
                </label>
                <div className="relative">
                  <User
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                    strokeWidth={1.5}
                  />
                  <Input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    placeholder="Admin username"
                    value={upwUsername}
                    onChange={(e) => {
                      setUpwUsername(e.target.value);
                      setUpwError("");
                    }}
                    className="pl-9 bg-muted/40 border-border/60 focus-visible:ring-primary/50 rounded-xl"
                    data-ocid="admin_login.username_input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                    strokeWidth={1.5}
                  />
                  <Input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Admin password"
                    value={upwPassword}
                    onChange={(e) => {
                      setUpwPassword(e.target.value);
                      setUpwError("");
                    }}
                    className="pl-9 bg-muted/40 border-border/60 focus-visible:ring-primary/50 rounded-xl"
                    data-ocid="admin_login.password_input"
                  />
                </div>
              </div>

              {upwError && (
                <div
                  className="flex items-center gap-2 text-destructive text-xs justify-center"
                  data-ocid="admin_login.credentials_error_state"
                >
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {upwError}
                </div>
              )}

              <Button
                type="submit"
                className="w-full gap-2 rounded-full font-semibold mt-2"
                disabled={upwSubmitting}
                data-ocid="admin_login.credentials_submit_button"
              >
                <KeyRound className="w-4 h-4" strokeWidth={1.5} />
                {upwSubmitting ? "Verifying..." : "Login"}
              </Button>
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Session expires in 30 minutes.{" "}
          <a href="/" className="text-primary hover:underline">
            Return to store
          </a>
        </p>
      </div>
    </div>
  );
}
