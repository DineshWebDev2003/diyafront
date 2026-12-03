import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, KeyRound, Lock, Mail } from "lucide-react";
import { AuthShell } from "@/components/layout/AuthShell";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      const res = await apiRequest<{ message?: string }>("/auth/forgot-password", {
        method: "POST",
        body: { email },
      });
      setMsg(res.message || "Reset code sent to your email.");
      setStep("reset");
    } catch (error: any) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetPw = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      await apiRequest("/auth/reset-password", {
        method: "POST",
        body: {
          email,
          otp: token,
          password,
          password_confirmation: password,
        },
      });
      window.location.href = "/login";
    } catch (error: any) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h2 className="text-center font-heading text-2xl font-bold text-[#4A000E]">
        {step === "email" ? "Forgot Password?" : "Reset Password"}
      </h2>
      <p className="mt-1 text-center font-body text-xs text-[#5E4B43]">
        {step === "email"
          ? "Enter your registered email to receive a reset token."
          : "Enter the reset token and your new password."}
      </p>

      {msg && (
        <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-center text-xs text-green-700">
          {msg}
        </p>
      )}
      {err && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-600">
          {err}
        </p>
      )}

      {step === "email" ? (
        <form onSubmit={sendCode} className="mt-4 space-y-3">
          <label className="flex items-center gap-2.5 rounded-xl border border-[#D4AF6A]/80 bg-[#F3E1BE]/70 px-3.5 py-2.5">
            <Mail className="h-4 w-4 text-[#7A5C38]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Registered Email Address"
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#740018] py-2.5 font-ui text-sm font-semibold text-white"
          >
            {loading ? "Sending…" : "Send Reset Code"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      ) : (
        <form onSubmit={resetPw} className="mt-4 space-y-3">
          <label className="flex items-center gap-2.5 rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5">
            <KeyRound className="h-4 w-4 text-[#846E65]" />
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Reset Token / OTP"
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2.5 rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5">
            <Lock className="h-4 w-4 text-[#846E65]" />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New Password (8+ chars)"
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#740018] py-2.5 font-ui text-sm font-semibold text-white"
          >
            {loading ? "Resetting…" : "Reset Password"}
          </button>
        </form>
      )}

      <p className="mt-4 text-center font-body text-xs text-[#3A2B24]">
        Remember your password?{" "}
        <Link to="/login" className="font-ui font-bold text-[#C97A16] hover:underline">
          Back to Login
        </Link>
      </p>
    </AuthShell>
  );
}
