import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, KeyRound, User } from "lucide-react";
import { AuthShell } from "@/components/layout/AuthShell";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/otp")({
  component: OtpVerifyPage,
});

function OtpVerifyPage() {
  const [userId, setUserId] = useState("");
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      const res = await apiRequest<{ token?: string }>("/auth/verify-otp", {
        method: "POST",
        body: { user_id: Number(userId), otp },
      });
      if (res.token) {
        localStorage.setItem("auth_token", res.token);
        window.location.href = "/dashboard";
      }
    } catch (error: any) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h2 className="text-center font-heading text-2xl font-bold text-[#4A000E]">
        Verify OTP
      </h2>
      <p className="mt-1 text-center font-body text-xs text-[#5E4B43]">
        Enter your User ID and 6-digit verification code.
      </p>
      {err && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-600">
          {err}
        </p>
      )}
      <form onSubmit={verify} className="mt-4 space-y-3">
        <label className="flex items-center gap-2.5 rounded-xl border border-[#D4AF6A]/80 bg-[#F3E1BE]/70 px-3.5 py-2.5">
          <User className="h-4 w-4 text-[#7A5C38]" />
          <input
            type="text"
            required
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="User ID"
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-2.5 rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5">
          <KeyRound className="h-4 w-4 text-[#846E65]" />
          <input
            type="text"
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="6-Digit OTP"
            className="w-full bg-transparent text-sm tracking-widest focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#740018] py-2.5 font-ui text-sm font-semibold text-white"
        >
          {loading ? "Verifying…" : "Verify & Login"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
      <p className="mt-4 text-center font-body text-xs text-[#3A2B24]">
        <Link to="/login" className="font-ui font-bold text-[#C97A16] hover:underline">
          Back to Login
        </Link>
      </p>
    </AuthShell>
  );
}
