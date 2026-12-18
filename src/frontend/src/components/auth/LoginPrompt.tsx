import { EmailLoginForm } from "@/components/auth/EmailLoginForm";
import { EmailSignupForm } from "@/components/auth/EmailSignupForm";
import { useStore } from "@/store/useStore";
import { useNavigate } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";

interface LoginPromptProps {
  title?: string;
  description?: string;
  ocidPrefix?: string;
  onEmailAuthSuccess?: () => void;
}

export function LoginPrompt({
  ocidPrefix = "auth",
  onEmailAuthSuccess,
}: LoginPromptProps) {
  const navigate = useNavigate();
  const setEmailAuthenticated = useStore((s) => s.setEmailAuthenticated);
  const [emailMode, setEmailMode] = useState<"login" | "signup">("login");

  const handleSuccess = () => {
    setEmailAuthenticated(true);
    onEmailAuthSuccess?.();
    navigate({ to: "/" });
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-12"
      data-ocid={`${ocidPrefix}.login_prompt`}
    >
      {/* ByteShop logo mark */}
      <div className="w-12 h-12 rounded-2xl bg-[#111] border border-[#333] flex items-center justify-center font-display font-bold text-white text-xl mb-3 shadow-lg">
        B
      </div>
      <span className="font-display font-semibold text-base text-white tracking-tight mb-1">
        ByteShop
      </span>

      {/* Login / Signup tabs */}
      <div className="flex rounded-lg bg-[#0D0D0D] border border-[#222] p-0.5 mt-5 mb-6 w-full max-w-sm">
        <button
          type="button"
          onClick={() => setEmailMode("login")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            emailMode === "login"
              ? "bg-[#1A237E] text-white shadow"
              : "text-[#888] hover:text-[#C0C0C0]"
          }`}
          data-ocid={`${ocidPrefix}.login_tab`}
        >
          <Mail className="w-3.5 h-3.5" />
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setEmailMode("signup")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            emailMode === "signup"
              ? "bg-[#1A237E] text-white shadow"
              : "text-[#888] hover:text-[#C0C0C0]"
          }`}
          data-ocid={`${ocidPrefix}.signup_tab`}
        >
          Create Account
        </button>
      </div>

      <div className="w-full max-w-sm">
        {emailMode === "login" ? (
          <div className="space-y-4">
            <div className="text-center mb-2">
              <h2 className="font-display font-bold text-lg text-white">
                Welcome back
              </h2>
              <p className="text-[#A0A0A0] text-xs mt-0.5">
                Sign in to your ByteShop account
              </p>
            </div>
            <EmailLoginForm onSuccess={handleSuccess} />
            <p className="text-center text-xs text-[#888]">
              No account?{" "}
              <button
                type="button"
                onClick={() => setEmailMode("signup")}
                className="text-[#818CF8] hover:text-[#A5B4FC] underline-offset-2 hover:underline"
                data-ocid={`${ocidPrefix}.switch_to_signup`}
              >
                Create one
              </button>
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center mb-2">
              <h2 className="font-display font-bold text-lg text-white">
                Create account
              </h2>
              <p className="text-[#A0A0A0] text-xs mt-0.5">
                Join ByteShop today
              </p>
            </div>
            <EmailSignupForm onSuccess={handleSuccess} />
            <p className="text-center text-xs text-[#888]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setEmailMode("login")}
                className="text-[#818CF8] hover:text-[#A5B4FC] underline-offset-2 hover:underline"
                data-ocid={`${ocidPrefix}.switch_to_login`}
              >
                Sign in
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
