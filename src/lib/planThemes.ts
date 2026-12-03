export type PlanThemeKey =
  | "maroon"
  | "crimson"
  | "gold"
  | "emerald"
  | "sapphire"
  | "obsidian";

export const PLAN_CARD_THEMES: Record<
  PlanThemeKey,
  { label: string; swatch: string; cardBg: string; headerBg: string; buttonBg: string }
> = {
  maroon: {
    label: "Classic Maroon",
    swatch: "#4A000E",
    cardBg: "border border-[#E5C9A8]/70 bg-[#FAF3EA]",
    headerBg: "bg-[linear-gradient(135deg,#4A000E_0%,#3B000B_100%)] text-[#F5EBDD]",
    buttonBg: "border border-[#D4A36A] bg-white text-[#4A000E] hover:bg-[#F89F4D] hover:text-[#2D090F]",
  },
  crimson: {
    label: "Royal Crimson",
    swatch: "#740018",
    cardBg: "border-2 border-[#740018]/35 bg-[#FDF5F6]",
    headerBg: "bg-[linear-gradient(135deg,#740018_0%,#4A000E_60%,#2E0008_100%)] text-[#F6DFC4]",
    buttonBg: "bg-[#740018] text-white hover:bg-[#5C0013]",
  },
  gold: {
    label: "Royal Gold",
    swatch: "#D4881C",
    cardBg: "border-2 border-[#F89F4D] bg-[radial-gradient(circle_at_50%_15%,#FFFDF7_0%,#FAF0DC_65%,#F0DEC0_100%)]",
    headerBg: "bg-[linear-gradient(135deg,#6B3E00_0%,#B87414_50%,#4A2900_100%)] text-[#FFF5E0]",
    buttonBg: "bg-[linear-gradient(90deg,#D4881C_0%,#F89F4D_50%,#D4881C_100%)] text-[#2D090F] font-bold hover:opacity-95",
  },
  emerald: {
    label: "Emerald",
    swatch: "#047857",
    cardBg: "border-2 border-[#059669]/45 bg-[#F2FBF7]",
    headerBg: "bg-[linear-gradient(135deg,#064E3B_0%,#047857_55%,#022C22_100%)] text-[#ECFDF5]",
    buttonBg: "bg-[#065F46] text-white hover:bg-[#064E3B]",
  },
  sapphire: {
    label: "Royal Blue",
    swatch: "#1D4ED8",
    cardBg: "border-2 border-[#2563EB]/40 bg-[#F3F7FF]",
    headerBg: "bg-[linear-gradient(135deg,#1E3A8A_0%,#1D4ED8_55%,#172554_100%)] text-[#EFF6FF]",
    buttonBg: "bg-[#1E3A8A] text-white hover:bg-[#172554]",
  },
  obsidian: {
    label: "Midnight Dark",
    swatch: "#261B1E",
    cardBg: "border-2 border-[#4A353B] bg-[#F5F0F1]",
    headerBg: "bg-[linear-gradient(135deg,#1F1A1C_0%,#3A2529_55%,#120D0E_100%)] text-[#F6DFC4]",
    buttonBg: "bg-[#261B1E] text-[#F89F4D] hover:bg-[#120D0E]",
  },
};

export function isUnlimitedValue(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  const s = String(v).trim();
  return s === "-1" || Number(s) === -1;
}

export function isUnlimitedPlan(plan: any): boolean {
  if (!plan) return false;
  return (
    isUnlimitedValue(plan.credits) ||
    isUnlimitedValue(plan.contact_quota) ||
    isUnlimitedValue(plan.message_quota) ||
    isUnlimitedValue(plan.period) ||
    isUnlimitedValue(plan.duration_days)
  );
}

export function formatQuotaValue(v: unknown): string | number {
  return isUnlimitedValue(v) ? "Unlimited" : Number(v ?? 0);
}

export function formatPeriodValue(period: unknown, durationDays?: unknown): string {
  if (isUnlimitedValue(period) || (!period && isUnlimitedValue(durationDays))) {
    return "Unlimited";
  }
  const s = String(period ?? "").trim();
  if (s) return s;
  return `${durationDays ?? 90} Days Validity`;
}

export function resolvePlanTheme(color?: string | null, popular?: boolean, unlimited?: boolean) {
  const key = (color && color in PLAN_CARD_THEMES
    ? color
    : unlimited
      ? "gold"
      : popular
        ? "crimson"
        : "maroon") as PlanThemeKey;
  return {
    key,
    ...PLAN_CARD_THEMES[key],
  };
}
