import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLoginEmail } from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface FormValues {
  email: string;
  password: string;
}

interface Props {
  onSuccess: () => void;
}

export function EmailLoginForm({ onSuccess }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const login = useLoginEmail();
  const setEmailAuthenticated = useStore((s) => s.setEmailAuthenticated);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();

  const onSubmit = handleSubmit(async (data) => {
    const token = await login.mutateAsync({
      email: data.email,
      password: data.password,
    });
    localStorage.setItem("emailAuthToken", token);
    localStorage.setItem("emailAuthEmail", data.email);
    setEmailAuthenticated(true);
    onSuccess();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label
          htmlFor="login-email"
          className="text-[#C0C0C0] text-xs font-medium"
        >
          Email address
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666]" />
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="pl-9 bg-[#0D0D0D] border-[#333] text-white placeholder:text-[#555] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20"
            data-ocid="email_login.email_input"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^@]+@[^@]+\.[^@]+$/,
                message: "Enter a valid email",
              },
            })}
          />
        </div>
        {errors.email && (
          <p
            className="text-red-400 text-xs"
            data-ocid="email_login.email_field_error"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="login-password"
          className="text-[#C0C0C0] text-xs font-medium"
        >
          Password
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666]" />
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Your password"
            className="pl-9 pr-10 bg-[#0D0D0D] border-[#333] text-white placeholder:text-[#555] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20"
            data-ocid="email_login.password_input"
            {...register("password", { required: "Password is required" })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666] hover:text-[#A0A0A0]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p
            className="text-red-400 text-xs"
            data-ocid="email_login.password_field_error"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      {login.error && (
        <p
          className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2"
          data-ocid="email_login.error_state"
        >
          Invalid email or password
        </p>
      )}

      <Button
        type="submit"
        disabled={login.isPending}
        className="w-full bg-[#E5E5E5] hover:bg-white text-black font-semibold h-10 text-sm"
        data-ocid="email_login.submit_button"
      >
        {login.isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
