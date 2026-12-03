import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, User } from "lucide-react";
import { AuthSecondaryActions, AuthShell } from "@/components/layout/AuthShell";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/login")({
  component: Login,
});

type AuthResponse = { token: string; user?: { role?: string } };

function redirectAfterLogin(data: AuthResponse) {
  if (!data.token) {
    window.location.href = "/dashboard";
    return;
  }
  localStorage.setItem("auth_token", data.token);
  const role = data.user?.role ?? "member";
  localStorage.setItem("auth_role", role);
  if (["admin", "manager"].includes(role)) {
    localStorage.setItem("admin_token", data.token);
    window.location.href = "/admin";
    return;
  }
  if (role === "staff") {
    localStorage.setItem("admin_token", data.token);
    window.location.href = "/staff";
    return;
  }
  localStorage.removeItem("admin_token");
  window.location.href = "/dashboard";
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        body: { login: email, password },
      });
      redirectAfterLogin(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setGoogleLoading(true);
    setError(null);
    try {
      const data = await apiRequest<AuthResponse>("/auth/google", {
        method: "POST",
        body: { credential },
      });
      redirectAfterLogin(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell>
      <h2 className="text-center font-heading text-[24px] font-bold leading-tight text-[#4A000E] sm:text-[28px] lg:text-[#740018]">
        Welcome Back!
      </h2>
      <p className="mt-1 text-center font-body text-[12.5px] text-[#5E4B43] sm:text-[13px] lg:text-[#846E65]">
        Login to find your perfect match.
      </p>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-600 sm:text-sm">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5 sm:mt-5 sm:space-y-3">
        {/* Email */}
        <label className="flex items-center gap-2.5 rounded-xl border border-[#D4AF6A]/80 bg-[#F3E1BE]/70 px-3.5 py-2.5 transition-colors focus-within:border-[#F89F4D] sm:gap-3 sm:px-4 sm:py-3 lg:border-[#E5D9CC] lg:bg-white">
          <User className="h-4 w-4 shrink-0 text-[#7A5C38] lg:text-[#846E65]" />
          <input
            type="text"
            name="login"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Email or Mobile Number / Profile ID"
            className="w-full bg-transparent font-body text-[13.5px] text-[#202020] placeholder:text-[#7A6655] focus:outline-none sm:text-sm lg:placeholder:text-[#A9988C]"
          />
        </label>

        {/* Password */}
        <label className="flex items-center gap-2.5 rounded-xl border border-[#DECBB8] bg-white/85 px-3.5 py-2.5 transition-colors focus-within:border-[#F89F4D] sm:gap-3 sm:px-4 sm:py-3 lg:border-[#E5D9CC] lg:bg-white">
          <Lock className="h-4 w-4 shrink-0 text-[#846E65]" />
          <input
            type={showPw ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Password"
            className="w-full bg-transparent font-body text-[13.5px] text-[#202020] placeholder:text-[#8F7D71] focus:outline-none sm:text-sm lg:placeholder:text-[#A9988C]"
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="shrink-0 text-[#846E65] hover:text-[#740018]"
            aria-label="Toggle password"
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </label>

        {/* Remember + forgot */}
        <div className="flex items-center justify-between pt-0.5">
          <label className="flex cursor-pointer items-center gap-2 font-body text-[12.5px] text-[#3A2B24] sm:text-[13px] lg:text-[#202020]">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded border-[#D4C3B3] accent-[#740018] sm:h-4 sm:w-4"
            />
            Remember Me
          </label>
          <Link
            to="/forgot-password"
            className="font-ui text-[12.5px] font-medium text-[#5E4B43] hover:text-[#740018] sm:text-[13px] lg:text-[#740018] lg:hover:text-[#F89F4D]"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#5E0012_0%,#740018_50%,#4A000E_100%)] py-2.5 font-ui text-sm font-semibold text-white shadow-[0_8px_20px_rgba(74,0,14,0.35)] transition-all hover:opacity-90 active:scale-[.98] disabled:opacity-60 sm:py-3 lg:bg-[linear-gradient(90deg,#740018_0%,#4A000E_100%)] lg:shadow-lg"
        >
          {loading ? "Signing in…" : "Login"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <AuthSecondaryActions
        showOtp={false}
        onGoogleCredential={handleGoogleCredential}
        googleLoading={googleLoading}
      />

      {/* Register link */}
      <p className="mt-4 text-center font-body text-[12.5px] text-[#3A2B24] sm:mt-5 sm:text-[13px] lg:text-[#202020]">
        New to Diya Matrimony?{" "}
        <Link
          to="/register"
          className="font-ui text-[12.5px] font-bold text-[#C97A16] hover:underline sm:text-[13px] lg:text-[#F89F4D]"
        >
          Register Free
        </Link>
      </p>
    </AuthShell>
  );
}
