import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface ChangePasswordCardProps {
  token: string;
  title?: string;
  subtitle?: string;
}

export function ChangePasswordCard({
  token,
  title = "Change Password",
  subtitle = "Update your account password. Other active sessions will be signed out automatically.",
}: ChangePasswordCardProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword) {
      setErrorMsg("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg("New password must be at least 8 characters.");
      return;
    }
    if (newPassword === currentPassword) {
      setErrorMsg("New password must be different from your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("New password and confirmation do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message?: string }>("/auth/change-password", {
        method: "POST",
        token,
        body: {
          current_password: currentPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        },
      });
      setSuccessMsg(res?.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not change password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-6 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#740018]/10 text-[#740018]">
          <Lock className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-bold text-[#4A000E]">{title}</h3>
          <p className="mt-0.5 font-body text-xs text-[#6E564C]">{subtitle}</p>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <div>
        <label className="block font-ui text-xs font-semibold text-[#6E564C]">
          Current Password
        </label>
        <div className="relative mt-1">
          <input
            type={showCurrent ? "text" : "password"}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Enter current password"
            className="w-full rounded-xl border border-[#DECBB8] bg-white py-2.5 pl-3 pr-10 text-sm focus:border-[#740018] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowCurrent((s) => !s)}
            aria-label={showCurrent ? "Hide current password" : "Show current password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#846E65] hover:text-[#4A000E]"
          >
            {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div>
        <label className="block font-ui text-xs font-semibold text-[#6E564C]">
          New Password <span className="font-normal text-[#846E65]">(min 8 characters)</span>
        </label>
        <div className="relative mt-1">
          <input
            type={showNew ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Enter new password"
            className="w-full rounded-xl border border-[#DECBB8] bg-white py-2.5 pl-3 pr-10 text-sm focus:border-[#740018] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowNew((s) => !s)}
            aria-label={showNew ? "Hide new password" : "Show new password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#846E65] hover:text-[#4A000E]"
          >
            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div>
        <label className="block font-ui text-xs font-semibold text-[#6E564C]">
          Confirm New Password
        </label>
        <div className="relative mt-1">
          <input
            type={showConfirm ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Re-enter new password"
            className="w-full rounded-xl border border-[#DECBB8] bg-white py-2.5 pl-3 pr-10 text-sm focus:border-[#740018] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((s) => !s)}
            aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#846E65] hover:text-[#4A000E]"
          >
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="inline-flex items-center gap-1 text-[11px] text-[#846E65]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#A47133]" />
          Protected against brute-force attempts
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-[#740018] px-6 py-2.5 font-ui text-xs font-semibold text-white transition-colors hover:bg-[#5C0013] disabled:opacity-60"
        >
          {submitting ? "Updating…" : "Update Password"}
        </button>
      </div>
    </form>
  );
}
