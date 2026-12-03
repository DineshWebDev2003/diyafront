import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Check, Crown, Eye, Heart, MessageCircle, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PlanRequestModal, type RequestablePlan } from "@/components/pricing/PlanRequestModal";
import { apiGet } from "@/lib/api";
import {
  formatPeriodValue,
  formatQuotaValue,
  isUnlimitedPlan,
  resolvePlanTheme,
} from "@/lib/planThemes";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
});

function PricingPage() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<RequestablePlan | null>(null);
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  const { data, isLoading } = useQuery({
    queryKey: ["public-plans"],
    queryFn: () => apiGet<any[] | { data: any[] }>("/plans"),
  });

  const plans = Array.isArray(data) ? data : (data?.data ?? []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_55%,#3B000B_100%)] text-[#F5EBDD]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
      />
      <img
        aria-hidden
        src="/plan-motif.jpg"
        alt=""
        className="pointer-events-none absolute -left-16 top-16 h-72 w-72 object-contain opacity-[0.14] mix-blend-screen"
      />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F89F4D]/45 bg-[#3B000B]/70 px-3.5 py-1 font-ui text-[11px] font-semibold uppercase tracking-wider text-[#F89F4D]">
            <Crown className="h-3.5 w-3.5" />
            Royal Membership
          </span>
          <h1 className="mt-3 font-heading text-3xl font-bold text-[#F6DFC4] sm:text-4xl">
            Membership Plans
          </h1>
          <p className="mt-2 font-body text-sm text-[#F5EBDD]/80">
            Swipe to compare credits, contact views, interests, and direct chat limits
          </p>
        </div>

        {/* Horizontal Swipeable Cards (styled like Listed Profile Cards) */}
        <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[430px] w-[84vw] max-w-[330px] shrink-0 snap-center animate-pulse rounded-2xl bg-[#FAF3EA]/15 sm:w-[320px]"
                />
              ))
            : plans.map((plan: any, idx: number) => {
                const popular = Boolean(plan.popular || plan.is_popular || idx === 1);
                const unlimited = isUnlimitedPlan(plan);
                const theme = resolvePlanTheme(plan.color, popular, unlimited);
                const credits = Number(plan.credits ?? 0);
                const contactQuota = Number(plan.contact_quota ?? 0);
                const messageQuota = Number(plan.message_quota ?? 0);
                const periodLabel = formatPeriodValue(plan.period, plan.duration_days);
                const features: string[] = Array.isArray(plan.features)
                  ? plan.features
                  : [
                      `${formatQuotaValue(credits)} Profile Credits (Interests)`,
                      `${formatQuotaValue(contactQuota)} Contact Views`,
                      `${formatQuotaValue(messageQuota)} Direct Member Chats`,
                      `Validity: ${periodLabel}`,
                    ];

                return (
                  <div
                    key={plan.id}
                    className={`group relative flex w-[84vw] max-w-[330px] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-2xl p-3 text-[#202020] shadow-[0_14px_38px_rgba(0,0,0,0.42)] transition-transform duration-300 hover:-translate-y-1 sm:w-[320px] ${theme.cardBg} ${
                      unlimited
                        ? "plan-gold-glow ring-2 ring-[#F89F4D]"
                        : popular
                          ? "ring-2 ring-[#F89F4D]"
                          : ""
                    }`}
                  >
                    {(unlimited || theme.key === "gold") && (
                      <div
                        aria-hidden
                        className="plan-gold-shimmer pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,235,180,0.28),transparent)]"
                      />
                    )}
                    <div>
                      {/* Card Header Banner (prebuilt theme + gold glow for unlimited) */}
                      <div className={`relative overflow-hidden rounded-xl p-5 text-center ${theme.headerBg}`}>
                        {(unlimited || popular) && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F89F4D] px-3 py-0.5 font-ui text-[10px] font-bold uppercase text-[#2D090F] shadow-sm">
                            <Sparkles className="h-2.5 w-2.5" />
                            {unlimited ? "Unlimited" : "Best Value"}
                          </span>
                        )}
                        <h2 className="mt-2 font-heading text-xl font-bold text-[#F6DFC4]">
                          {plan.name}
                        </h2>
                        <p className="mt-1 font-heading text-3xl font-bold text-[#F89F4D]">
                          ₹{Number(plan.price).toLocaleString("en-IN")}
                        </p>
                        <p className="mt-0.5 font-ui text-[11px] text-[#F5EBDD]/80">
                          {periodLabel}
                        </p>
                      </div>

                      {/* Quota Highlights: Credits, Contact Views, Interest / Chat */}
                      <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
                        <div className="rounded-xl border border-[#E5D7C6] bg-white px-2 py-2">
                          <Heart className="mx-auto h-3.5 w-3.5 text-[#740018]" />
                          <p className="mt-1 font-heading text-sm font-bold text-[#4A000E]">
                            {formatQuotaValue(credits)}
                          </p>
                          <p className="font-ui text-[9px] font-semibold uppercase text-[#6E564C]">
                            Interests
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E5D7C6] bg-white px-2 py-2">
                          <Eye className="mx-auto h-3.5 w-3.5 text-[#740018]" />
                          <p className="mt-1 font-heading text-sm font-bold text-[#4A000E]">
                            {formatQuotaValue(contactQuota)}
                          </p>
                          <p className="font-ui text-[9px] font-semibold uppercase text-[#6E564C]">
                            Contacts
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E5D7C6] bg-white px-2 py-2">
                          <MessageCircle className="mx-auto h-3.5 w-3.5 text-[#740018]" />
                          <p className="mt-1 font-heading text-sm font-bold text-[#4A000E]">
                            {formatQuotaValue(messageQuota)}
                          </p>
                          <p className="font-ui text-[9px] font-semibold uppercase text-[#6E564C]">
                            Chats
                          </p>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-2 px-1">
                        {features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-[#3A2B24]">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A47133]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!token) {
                          navigate({ to: "/login" });
                          return;
                        }
                        setSelectedPlan(plan);
                      }}
                      className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 font-ui text-xs font-semibold transition-colors ${theme.buttonBg}`}
                    >
                      Request Plan
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
        </div>
      </div>

      {token && (
        <PlanRequestModal
          plan={selectedPlan}
          token={token}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </div>
  );
}
