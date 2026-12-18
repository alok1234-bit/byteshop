import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLoginEmail, useSignupInitiate } from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface FormValues {
  name: string;
  email: string;
  password: string;
}

interface Props {
  onSuccess: () => void;
}

export function EmailSignupForm({ onSuccess }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const signup = useSignupInitiate();
  const loginEmail = useLoginEmail();
  const setEmailAuthenticated = useStore((s) => s.setEmailAuthenticated);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();

  const onSubmit = handleSubmit(async (data) => {
    // Step 1: create account
    await signup.mutateAsync({
      email: data.email,
      password: data.password,
    });
    // Step 2: immediately log in — no OTP needed
    const token = await loginEmail.mutateAsync({
      email: data.email,
      password: data.password,
    });
    localStorage.setItem("emailAuthToken", token);
    localStorage.setItem("emailAuthEmail", data.email);
    localStorage.setItem("emailAuthName", data.name);
    setEmailAuthenticated(true);
    onSuccess();
  });

  const isPending = signup.isPending || loginEmail.isPending;
  const error = signup.error ?? loginEmail.error;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Name */}
      <div className="space-y-1.5">
        <Label
          htmlFor="signup-name"
          className="text-[#C0C0C0] text-xs font-medium"
        >
          Full name
        </Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666]" />
          <Input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className="pl-9 bg-[#0D0D0D] border-[#333] text-white placeholder:text-[#555] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20"
            data-ocid="email_signup.name_input"
            {...register("name", { required: "Name is required" })}
          />
        </div>
        {errors.name && (
          <p
            className="text-red-400 text-xs"
            data-ocid="email_signup.name_field_error"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <Label
          htmlFor="signup-email"
          className="text-[#C0C0C0] text-xs font-medium"
        >
          Email address
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666]" />
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="pl-9 bg-[#0D0D0D] border-[#333] text-white placeholder:text-[#555] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20"
            data-ocid="email_signup.email_input"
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
            data-ocid="email_signup.email_field_error"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-1.5">
        <Label
          htmlFor="signup-password"
          className="text-[#C0C0C0] text-xs font-medium"
        >
          Password
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666]" />
          <Input
            id="signup-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            className="pl-9 pr-10 bg-[#0D0D0D] border-[#333] text-white placeholder:text-[#555] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20"
            data-ocid="email_signup.password_input"
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "At least 8 characters" },
            })}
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
            data-ocid="email_signup.password_field_error"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      {error && (
        <p
          className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2"
          data-ocid="email_signup.error_state"
        >
          {error.message.includes("duplicate") ||
          error.message.includes("exists")
            ? "An account with this email already exists"
            : error.message || "Signup failed. Please try again."}
        </p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#E5E5E5] hover:bg-white text-black font-semibold h-10 text-sm"
        data-ocid="email_signup.submit_button"
      >
        {isPending ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
