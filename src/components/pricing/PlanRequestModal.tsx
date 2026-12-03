import { useState } from "react";
import { CheckCircle2, Crown, Phone, X } from "lucide-react";
import { apiRequest } from "@/lib/api";

export type RequestablePlan = {
  id: number;
  name: string;
  price: number;
  period?: string;
  duration_days?: number;
  credits?: number;
  contact_quota?: number;
  message_quota?: number;
};

interface PlanRequestModalProps {
  plan: RequestablePlan | null;
  token: string;
  onClose: () => void;
}

export function PlanRequestModal({ plan, token, onClose }: PlanRequestModalProps) {
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!plan) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ message?: string }>("/plan-requests", {
        method: "POST",
        token,
        body: {
          plan_id: plan.id,
          phone: phone.trim() || undefined,
        },
      });
      setDoneMsg(
        res?.message ||
          "Your plan activation request has been emailed to our team. Staff will contact you and enable your plan shortly!",
      );
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not submit your plan request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#E5C9A8] bg-[#FDF9F4] p-6 text-[#2D090F] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAD8C7] pb-3">
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-[#740018]" />
            <h3 className="font-heading text-lg font-bold text-[#4A000E]">
              Request Plan Activation
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#6E564C] hover:bg-[#FAF3EA]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {doneMsg ? (
          <div className="py-5 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h4 className="mt-3 font-heading text-lg font-bold text-[#4A000E]">
              Request Sent!
            </h4>
            <p className="mt-2 font-body text-xs leading-relaxed text-[#4C2A24] sm:text-sm">
              {doneMsg}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-full bg-[#740018] px-8 py-2.5 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="rounded-xl border border-[#DECBB8] bg-white p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-heading text-base font-bold text-[#4A000E]">
                  {plan.name}
                </span>
                <span className="font-heading text-lg font-bold text-[#740018]">
                  ₹{Number(plan.price).toLocaleString("en-IN")}
                </span>
              </div>
              <p className="mt-1 text-[#6E564C]">
                {(plan.credits ?? 0) === -1 ? "Unlimited" : (plan.credits ?? 0)} Credits ·{" "}
                {(plan.contact_quota ?? 0) === -1 ? "Unlimited" : (plan.contact_quota ?? 0)} Contact Views ·{" "}
                {(plan.message_quota ?? 0) === -1 ? "Unlimited" : (plan.message_quota ?? 0)} Chats
              </p>
            </div>

            <div>
              <label className="mb-1 block font-ui text-xs font-semibold text-[#4C2A24]">
                Mobile Number <span className="font-normal text-[#846E65]">(Optional)</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#846E65]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter mobile number (or leave blank)"
                  className="w-full rounded-xl border border-[#DECBB8] bg-white py-2.5 pl-9 pr-3 text-xs focus:border-[#740018] focus:outline-none sm:text-sm"
                />
              </div>
              <p className="mt-1 text-[11px] text-[#846E65]">
                No online payment required — our staff will receive your request by email and activate your plan.
              </p>
            </div>

            {errorMsg && <p className="text-xs font-medium text-red-600">{errorMsg}</p>}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-[#DECBB8] py-2.5 font-ui text-xs font-semibold text-[#6E564C]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-full bg-[#740018] py-2.5 font-ui text-xs font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
              >
                {submitting ? "Sending Request…" : "Send Request"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
