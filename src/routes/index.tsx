import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Phone,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { LogoMark, Navbar } from "@/components/layout/Navbar";
import { PlanRequestModal, type RequestablePlan } from "@/components/pricing/PlanRequestModal";
import { apiGet, resolveMedia } from "@/lib/api";
import {
  formatPeriodValue,
  formatQuotaValue,
  isUnlimitedPlan,
  resolvePlanTheme,
} from "@/lib/planThemes";

const AGE_OPTIONS = ["18 - 25", "22 - 30", "26 - 35", "30 - 40", "40 - 50", "50 +"];
const RELIGION_FALLBACK = ["Any", "Hindu", "Muslim", "Christian", "Sikh", "Jain", "Other"];
const CITY_FALLBACK = [
  "Any",
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Salem",
  "Trichy",
  "Tiruppur",
  "Erode",
  "Vellore",
  "Hosur",
  "Thanjavur",
  "Tirunelveli",
];

const FEATURED_PROFILES = [
  {
    img: "/avatars/avatar_bride_green.png",
    name: "Priyanka M.",
    age: "25",
    degree: "B.Tech",
    city: "Chennai",
  },
  {
    img: "/avatars/avatar_groom_maroon.png",
    name: "Rohan K.",
    age: "28",
    degree: "MBA",
    city: "Bengaluru",
  },
  {
    img: "/avatars/avatar_bride_white.png",
    name: "Sneha R.",
    age: "26",
    degree: "MBBS",
    city: "Coimbatore",
  },
  {
    img: "/avatar-male.png",
    name: "Arjun S.",
    age: "29",
    degree: "MS",
    city: "Madurai",
  },
  {
    img: "/avatar-female.png",
    name: "Divya P.",
    age: "27",
    degree: "B.Arch",
    city: "Trichy",
  },
];

export const Route = createFileRoute("/")({
  component: Home,
});

/* ────────────────────────────────────────────────────────────────
   Home — Hero Section
   Mobile  : single-column, couple bleeds right behind text
   Desktop : 12-col grid, couple center-right, profile cards far-right
   Refs    : reference-pics/1000329166.png (mobile)
             reference-pics/1000329167.png (desktop)
   ──────────────────────────────────────────────────────────────── */
type FeaturedMember = {
  userId: number;
  name: string;
  gender?: string;
  age?: number | null;
  education?: string | null;
  profession?: string | null;
  city?: string | null;
  photo?: string | null;
  verified?: boolean;
};

type PublicPlan = {
  id: number;
  name: string;
  price: number;
  period?: string;
  color?: string | null;
  popular?: boolean;
  credits?: number;
  contact_quota?: number;
  message_quota?: number;
  features?: string[];
  is_active?: boolean;
};

function Home() {
  const navigate = useNavigate();
  const [looking, setLooking] = useState("Bride");
  const [age, setAge] = useState("22 - 30");
  const [religion, setReligion] = useState("Any");
  const [city, setCity] = useState("Chennai");
  const [religionOpts, setReligionOpts] = useState<string[]>(RELIGION_FALLBACK);
  const [cityOpts, setCityOpts] = useState<string[]>(CITY_FALLBACK);
  const [featuredProfiles, setFeaturedProfiles] = useState<FeaturedMember[]>([]);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [plans, setPlans] = useState<PublicPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<RequestablePlan | null>(null);
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  const visibleCount = Math.min(4, featuredProfiles.length);
  const visibleFeatured = Array.from({ length: visibleCount }, (_, offset) =>
    featuredProfiles[(featuredIdx + offset) % featuredProfiles.length]
  );

  useEffect(() => {
    apiGet<{ name: string }[]>("/reference/religions")
      .then((d) => setReligionOpts(["Any", ...d.map((r) => r.name)]))
      .catch(() => {});
    apiGet<{ name: string }[]>("/reference/cities")
      .then((d) => setCityOpts(["Any", ...d.map((c) => c.name)]))
      .catch(() => {});
    apiGet<PublicPlan[] | { data?: PublicPlan[] }>("/plans")
      .then((res) => {
        const list = Array.isArray(res) ? res : (res.data ?? []);
        setPlans(list.filter((p) => p.is_active !== false));
      })
      .catch(() => {})
      .finally(() => setPlansLoading(false));

    apiGet<{ data?: FeaturedMember[] } | FeaturedMember[]>("/members/featured")
      .then(async (res) => {
        const list = Array.isArray(res) ? res : (res.data ?? []);
        if (list.length >= 4) {
          setFeaturedProfiles(list);
        } else {
          const browse = await apiGet<{ data?: FeaturedMember[] }>("/members/browse", {
            per_page: 8,
          });
          setFeaturedProfiles(browse.data ?? list);
        }
      })
      .catch(() => {
        apiGet<{ data?: FeaturedMember[] }>("/members/browse", { per_page: 8 })
          .then((b) => setFeaturedProfiles(b.data ?? []))
          .catch(() => {});
      });
  }, []);

  const findMatch = () => {
    const range = age.match(/(\d+)\D+(\d+)/);
    const single = age.match(/(\d+)/);
    const age_min = range ? range[1] : single ? single[1] : undefined;
    const age_max = range ? range[2] : single ? String(Number(single[1]) + 20) : undefined;
    navigate({
      to: "/browse",
      search: {
        gender: looking === "Bride" ? "female" : looking === "Groom" ? "male" : undefined,
        age_min,
        age_max,
        religion: religion === "Any" ? undefined : religion,
        city: city === "Any" ? undefined : city,
      },
    });
  };
  return (
    <>
      {/* ══════════════════════  HERO  ══════════════════════ */}
      <div className="relative overflow-hidden bg-[linear-gradient(180deg,#4A000E_0%,#740018_45%,#8B001D_100%)]">
        {/* BG art (glows & gold arcs, SVG temple & flowers removed) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
        />

        {/* Temple backside image — bottom-left on all screens (replaces SVG temple & flowers) */}
        <div className="pointer-events-none absolute left-0 top-24 z-[3] h-[44%] w-[62%] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_55%,transparent_96%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_55%,transparent_96%)] sm:w-[48%] lg:bottom-0 lg:top-auto lg:h-[52%] lg:w-[34%] lg:[mask-image:linear-gradient(to_right,black_35%,transparent_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,black_35%,transparent_100%)]">
          <img
            aria-hidden
            src="/1000329522.webp"
            alt=""
            className="h-full w-full select-none object-contain object-left-bottom opacity-45 mix-blend-luminosity lg:opacity-35"
          />
        </div>

        {/* Gold disc — separate SVG behind couple */}
        <img
          aria-hidden
          src="/gold-disc.svg"
          alt=""
          className="pointer-events-none absolute right-[-14%] top-28 z-[4] h-[62vw] max-h-[420px] w-[62vw] max-w-[420px] lg:hidden"
        />
        <img
          aria-hidden
          src="/gold-disc.svg"
          alt=""
          className="pointer-events-none absolute right-[8%] top-36 z-[4] hidden h-[36vw] max-h-[540px] w-[36vw] max-w-[540px] lg:block"
        />

        {/* Couple image — larger, shifted right, seamless left & bottom fade on mobile */}
        <div className="pointer-events-none absolute right-[-10%] top-20 z-[5] h-[58%] w-[88%] overflow-hidden max-lg:[mask-image:linear-gradient(to_bottom,black_66%,transparent_100%)] max-lg:[-webkit-mask-image:linear-gradient(to_bottom,black_66%,transparent_100%)] sm:right-[-6%] sm:top-20 sm:h-[66%] sm:w-[76%] lg:right-[2%] lg:top-28 lg:h-[94%] lg:w-[60%]">
          <div className="h-full w-full max-lg:[mask-image:linear-gradient(to_right,transparent_0%,black_28%,black_100%)] max-lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_28%,black_100%)]">
            <img
              src="/couple.png"
              alt="Happy South Indian Wedding Couple"
              className="h-full w-full select-none object-cover object-top"
            />
          </div>
        </div>

        {/* Navbar */}
        <Navbar />

        {/* ── Hero content wrapper ── */}
        <div className="relative z-20 mx-auto max-w-[1440px] px-4 pb-0 pt-20 sm:px-6 sm:pt-28 lg:px-10 lg:pt-32">
          {/* ---------- Desktop grid (lg+) ---------- */}
          <div className="relative z-20 lg:min-h-[88vh]">
            {/* 3 Floating Profile Cards — desktop only */}
            <div className="pointer-events-none absolute right-0 top-8 z-[4] hidden flex-col gap-3 lg:flex xl:right-0">
              <div className="flex justify-end pr-3">
                <Sparkles className="h-5 w-5 text-[#F89F4D] animate-pulse" />
              </div>
              {[
                { src: "/couple-hindu.jpg", alt: "Hindu Wedding Couple" },
                { src: "/couple-muslim.jpg", alt: "Muslim Wedding Couple" },
                { src: "/couple-christian.jpg", alt: "Christian Wedding Couple" },
              ].map((av) => (
                <div
                  key={av.src}
                  className="h-24 w-20 overflow-hidden rounded-2xl border-2 border-[#F5EBDD]/40 bg-black/30 shadow-2xl backdrop-blur-md"
                >
                  <img
                    src={av.src}
                    alt={av.alt}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              ))}
            </div>

            {/* Text block — sits on the left, over the couple on mobile */}
            <div className="relative z-20 flex min-h-[62vh] flex-col justify-start sm:min-h-[70vh] lg:min-h-[88vh] lg:justify-center">
              <div className="max-w-[340px] sm:max-w-[480px] lg:-mt-48 lg:max-w-[640px]">
                {/* Eyebrow */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="font-ui text-[8px] font-medium tracking-[0.22em] text-[#F5EBDD]/80 sm:text-[11px] sm:tracking-[0.3em] lg:text-xs lg:tracking-[0.35em]">
                    TRADITION · TRUST · FOREVER
                  </span>
                  <span className="inline-block h-px w-10 bg-gradient-to-r from-[#F89F4D] to-transparent sm:w-20" />
                </div>

                {/* Heading */}
                <h1 className="mt-7 font-heading font-bold uppercase leading-[1.08] text-[#F5EBDD] sm:mt-8 lg:mt-6">
                  <span className="block text-[14px] sm:text-lg md:text-2xl lg:text-6xl">
                    Two Hearts.
                  </span>
                  <span className="block text-[#F89F4D] text-[14px] sm:text-lg md:text-2xl lg:text-6xl">
                    One Beautiful
                  </span>
                  <span className="block text-[28px] sm:text-4xl md:text-5xl lg:text-6xl">
                    Journey.
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="mt-3 max-w-[260px] font-body text-[13px] font-bold leading-snug text-[#F5EBDD]/85 sm:mt-5 sm:max-w-md sm:text-base lg:max-w-xl lg:text-lg lg:leading-relaxed">
                  Find someone who makes
                  <br className="lg:hidden" />
                  your life more beautiful.
                </p>

                {/* Gold swash */}
                <svg
                  aria-hidden
                  viewBox="0 0 240 14"
                  className="ml-[30%] mt-1 h-3 w-28 sm:ml-[40%] sm:h-3.5 sm:w-44"
                >
                  <path
                    d="M3 10 C70 3 160 3 237 8"
                    fill="none"
                    stroke="#F89F4D"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>

                {/* CTA buttons */}
                <div className="mt-4 flex flex-col items-start gap-2 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
                  <Link
                    to="/browse"
                    className="group inline-flex items-center gap-1.5 rounded-full bg-[#F89F4D] px-3.5 py-1.5 font-ui text-[10px] font-semibold text-[#202020] shadow-lg shadow-[#F89F4D]/25 transition-all hover:bg-[#b58c49] sm:gap-2 sm:px-7 sm:py-3.5 sm:text-sm lg:text-base"
                  >
                    Explore Profiles
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1 sm:h-4 sm:w-4" />
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F5EBDD]/60 px-3 py-1.5 font-ui text-[10px] font-medium text-[#F5EBDD] transition-colors hover:border-[#F89F4D] hover:text-[#F89F4D] sm:gap-3 sm:px-6 sm:py-3.5 sm:text-sm lg:text-base"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-current sm:h-7 sm:w-7">
                      <Play className="h-2 w-2 fill-current sm:h-3.5 sm:w-3.5" />
                    </span>
                    Watch Our Story
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Search bar — overlaps hero bottom ── */}
        <div className="relative z-30 -mt-24 px-4 sm:-mt-24 sm:px-6 lg:-mt-36 lg:px-10">
          <div className="mx-auto w-[82%] max-w-[976px] rounded-[22px] border border-[#E9DACB] bg-[#FAF3EA] p-2 shadow-[0_16px_48px_rgba(0,0,0,0.35)] sm:w-[84%] sm:rounded-[28px] sm:p-4 lg:w-full lg:rounded-full lg:p-3.5">
            <div className="flex flex-col gap-0.5 lg:flex-row lg:items-center lg:gap-0">
              {/* I'm looking for */}
              <SearchField
                icon={<Users className="h-5 w-5" />}
                label="I'm looking for"
                value={looking}
                options={["Bride", "Groom", "Any"]}
                onChange={setLooking}
              />
              <Divider />

              {/* Age */}
              <SearchField
                icon={<Calendar className="h-5 w-5" />}
                label="Age"
                value={age}
                options={AGE_OPTIONS}
                onChange={setAge}
              />
              <Divider />

              {/* Religion */}
              <SearchField
                icon={<span className="text-lg font-bold leading-none text-[#740018]">ॐ</span>}
                label="Religion"
                value={religion}
                options={religionOpts}
                onChange={setReligion}
              />
              <Divider />

              {/* Location */}
              <SearchField
                icon={<MapPin className="h-5 w-5" />}
                label="Location"
                value={city}
                options={cityOpts}
                onChange={setCity}
              />

              {/* Submit */}
              <button
                type="button"
                onClick={findMatch}
                className="mt-1.5 inline-flex items-center justify-center gap-2 rounded-full bg-[#740018] px-5 py-2 font-ui text-[11px] font-semibold text-white shadow-md transition-all hover:bg-[#5C0013] active:scale-[.97] sm:mt-2 sm:px-8 sm:py-3 sm:text-sm lg:mt-0 lg:ml-2 lg:shrink-0 lg:py-3.5"
              >
                <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Find Your Match
              </button>
            </div>
          </div>
        </div>

        {/* ── Trust badges ── */}
        <div className="relative z-20 mx-auto flex max-w-[1440px] flex-nowrap items-center px-3 pb-12 pt-4 text-[#F5EBDD] sm:px-6 sm:pb-14 sm:pt-6 lg:px-10 lg:pb-16">
          <div className="flex w-full flex-nowrap items-center justify-between gap-1.5 sm:justify-start sm:gap-6">
            <TrustBadge
              icon={<Users className="h-5 w-5 sm:h-12 sm:w-12" />}
              stat="1M+"
              label="Happy Members"
            />
            <span className="block h-7 w-px shrink-0 bg-[#F89F4D]/50 sm:h-14" />
            <TrustBadge
              icon={<ShieldCheck className="h-5 w-5 sm:h-12 sm:w-12" />}
              stat="100%"
              label="Trusted Platform"
            />
            <span className="block h-7 w-px shrink-0 bg-[#F89F4D]/50 sm:h-14" />
            <TrustBadge
              icon={<Heart className="h-5 w-5 sm:h-12 sm:w-12" />}
              stat="Thousands"
              label="Successful Marriages"
            />
          </div>
        </div>
      </div>

      {/* ══════════════════════  WHY CHOOSE US  ══════════════════════ */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#5C0012_0%,#4A000E_55%,#3B000B_100%)] py-12 sm:py-16 lg:py-20">
        {/* Subtle mandala / glow BG */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-45"
          style={{ backgroundImage: "url('/hero-bg.svg')" }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-4 text-center sm:px-6 lg:px-10">
          {/* Section heading */}
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <span className="flex items-center gap-1.5">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#D6A46A] sm:w-24 lg:w-32" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
            </span>
            <h2 className="font-heading text-2xl font-semibold text-[#F6DFC4] sm:text-3xl lg:text-[34px]">
              Why Choose Us?
            </h2>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#D6A46A] sm:w-24 lg:w-32" />
            </span>
          </div>

          {/* Feature cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-3 sm:gap-5 lg:gap-7">
            <FeatureCard
              icon={<BadgeCheck className="h-8 w-8 stroke-[1.6] text-[#A47133] sm:h-9 sm:w-9" />}
              title="Verified Profiles"
              description="100% verified profiles with multi-level background checks."
            />
            <FeatureCard
              icon={<Lock className="h-8 w-8 stroke-[1.6] text-[#A47133] sm:h-9 sm:w-9" />}
              title={
                <>
                  Your Privacy
                  <br />
                  Our Priority
                </>
              }
              description="Control who sees your photos, contact info, and profile details."
            />
            <FeatureCard
              icon={<HeartHandshake className="h-8 w-8 stroke-[1.6] text-[#A47133] sm:h-9 sm:w-9" />}
              title={
                <>
                  Built for
                  <br />
                  Lasting Bonds
                </>
              }
              description="Designed specifically to help you find meaningful, lifelong relationships."
            />
          </div>
        </div>
      </section>
      {/* ══════════════════════  FEATURED PROFILES  ══════════════════════ */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#3B000B_0%,#4A000E_55%,#340009_100%)] pb-14 pt-6 sm:pb-20 sm:pt-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url('/hero-bg.svg')" }}
        />

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <span className="flex items-center gap-1.5">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#D6A46A] sm:w-24 lg:w-32" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
            </span>
            <h2 className="font-heading text-2xl font-semibold text-[#F6DFC4] sm:text-3xl lg:text-[34px]">
              Featured Profiles
            </h2>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#D6A46A] sm:w-24 lg:w-32" />
            </span>
          </div>
          <p className="mt-2.5 text-center font-body text-xs text-[#F5EBDD]/80 sm:text-sm">
            Handpicked matches from our verified community
          </p>

          {/* 4-card carousel with left & right gold arrows */}
          <div className="mt-8 flex items-center gap-2 sm:mt-10 sm:gap-4">
            <button
              type="button"
              disabled={featuredProfiles.length === 0}
              onClick={() =>
                setFeaturedIdx(
                  (i) => (i - 1 + featuredProfiles.length) % featuredProfiles.length
                )
              }
              aria-label="Previous profiles"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#F89F4D] transition-colors hover:bg-white/10 hover:text-[#FFD09B] disabled:opacity-40 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7" />
            </button>

            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {visibleFeatured.map((p) => {
                const imgSrc =
                  resolveMedia(p.photo) ||
                  (p.gender === "male" ? "/avatar-male.png" : "/avatar-female.png");

                return (
                  <div
                    key={p.userId}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate({ to: "/profiles/$id", params: { id: String(p.userId) } })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate({ to: "/profiles/$id", params: { id: String(p.userId) } });
                      }
                    }}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-[#FAF3EA] p-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.38)] transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[4/4.2] overflow-hidden rounded-xl bg-[#EFE2CF]">
                      <img
                        src={imgSrc}
                        alt={p.name}
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAF3EA]/90 px-2.5 py-0.5 font-ui text-[10px] font-semibold text-[#4A000E] shadow-xs backdrop-blur-xs">
                        <Check className="h-2.5 w-2.5 text-[#A47133]" />
                        {p.verified !== false ? "Verified" : "Member"}
                      </span>
                    </div>
                    <div className="px-2 pb-2 pt-3 text-center">
                      <h3 className="font-heading text-base font-bold text-[#4A000E] sm:text-[17px]">
                        {p.name}
                        {p.age ? `, ${p.age}` : ""}
                      </h3>
                      <p className="mt-0.5 truncate font-body text-xs text-[#6E564C]">
                        {[p.education || p.profession, p.city].filter(Boolean).join(", ") ||
                          "Verified Member"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={featuredProfiles.length === 0}
              onClick={() =>
                setFeaturedIdx((i) => (i + 1) % featuredProfiles.length)
              }
              aria-label="Next profiles"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#F89F4D] transition-colors hover:bg-white/10 hover:text-[#FFD09B] disabled:opacity-40 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-6 w-6 sm:h-7 sm:w-7" />
            </button>
          </div>

          <div className="mt-8 text-center sm:mt-10">
            <Link
              to="/profiles"
              className="inline-flex items-center gap-2 rounded-full bg-[#E5A952] px-8 py-3 font-ui text-sm font-semibold text-[#2D090F] shadow-lg shadow-black/30 transition-all hover:bg-[#F89F4D]"
            >
              View More Profiles
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════  SUCCESS STORIES  ══════════════════════ */}
      <section className="bg-[linear-gradient(180deg,#FFFFFF_0%,#FAF3EA_100%)] py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-[#F89F4D] sm:w-16" />
            <h2 className="font-heading text-xl font-bold text-[#740018] sm:text-2xl lg:text-3xl">
              Success Stories
            </h2>
            <span className="h-px w-10 bg-[#F89F4D] sm:w-16" />
          </div>
          <p className="mt-3 text-center font-body text-sm text-[#846E65]">
            Real couples, real forever stories
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-3">
            {[
              {
                quote: "We found each other here and got married within a year. Truly blessed!",
                names: "Rahul & Priya",
                place: "Chennai",
              },
              {
                quote: "The verified profiles made everything safe and simple. Highly recommend!",
                names: "Vignesh & Aarthi",
                place: "Coimbatore",
              },
              {
                quote: "From our first chat to our wedding — every moment was magical.",
                names: "Suresh & Kavya",
                place: "Madurai",
              },
            ].map((s) => (
              <figure
                key={s.names}
                className="rounded-3xl border border-[#E9DACB] bg-[#FAF3EA] p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-[#F89F4D]/50 hover:shadow-[0_16px_36px_rgba(116,0,24,0.08)] sm:p-7"
              >
                <div className="flex gap-0.5 text-[#F89F4D]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-3 font-body text-sm leading-relaxed text-[#202020]">
                  “{s.quote}”
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#740018] font-heading text-sm font-bold text-[#F89F4D]">
                    {s.names.charAt(0)}
                  </span>
                  <span>
                    <span className="block font-ui text-sm font-bold text-[#740018]">
                      {s.names}
                    </span>
                    <span className="font-body text-xs text-[#846E65]">{s.place}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════  PRICING  ══════════════════════ */}
      <section
        id="pricing"
        className="relative scroll-mt-20 overflow-hidden bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_55%,#3B000B_100%)] py-14 sm:py-20"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
        />

        {/* Generated gold mandala motif spread at low opacity */}
        <img
          aria-hidden
          src="/plan-motif.jpg"
          alt=""
          className="pointer-events-none absolute -left-16 top-6 z-[1] h-64 w-64 select-none object-contain opacity-[0.14] mix-blend-screen sm:h-80 sm:w-80 lg:left-[3%]"
        />
        <img
          aria-hidden
          src="/plan-motif.jpg"
          alt=""
          className="pointer-events-none absolute -right-16 top-1/3 z-[1] h-72 w-72 rotate-45 select-none object-contain opacity-[0.12] mix-blend-screen sm:h-96 sm:w-96 lg:right-[2%]"
        />
        <img
          aria-hidden
          src="/plan-motif.jpg"
          alt=""
          className="pointer-events-none absolute -bottom-16 left-1/3 z-[1] h-64 w-64 -rotate-12 select-none object-contain opacity-[0.12] mix-blend-screen sm:h-80 sm:w-80"
        />

        {/* Glowing golden SVG lotus/mandala background behind plans */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(248,159,77,0.22)_0%,rgba(248,159,77,0)_70%)] blur-2xl sm:h-[680px] sm:w-[680px]"
        />
        <svg
          aria-hidden
          viewBox="0 0 800 420"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[1] w-[96%] max-w-[1100px] -translate-x-1/2 -translate-y-1/2 opacity-20"
          fill="none"
        >
          <circle cx="400" cy="210" r="195" stroke="#F89F4D" strokeWidth="1" strokeDasharray="6 8" />
          <circle cx="400" cy="210" r="150" stroke="#F89F4D" strokeWidth="0.8" />
          <circle cx="400" cy="210" r="105" stroke="#F89F4D" strokeWidth="0.6" strokeDasharray="3 6" />
          <path
            d="M400 18 L408 38 L428 46 L408 54 L400 74 L392 54 L372 46 L392 38 Z"
            fill="#F89F4D"
            opacity="0.7"
          />
          <path
            d="M120 120 Q400 30 680 120"
            stroke="#F89F4D"
            strokeWidth="0.9"
            opacity="0.5"
          />
          <path
            d="M120 300 Q400 390 680 300"
            stroke="#F89F4D"
            strokeWidth="0.9"
            opacity="0.5"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <span className="flex items-center gap-1.5">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#D6A46A] sm:w-24 lg:w-32" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
            </span>
            <h2 className="font-heading text-2xl font-semibold text-[#F6DFC4] sm:text-3xl lg:text-[34px]">
              Membership Plans
            </h2>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#D6A46A] sm:w-24 lg:w-32" />
            </span>
          </div>
          <p className="mt-2.5 text-center font-body text-xs text-[#F5EBDD]/80 sm:text-sm">
            Choose a plan with verified credits and benefits for your journey to forever
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-10 md:grid-cols-3 lg:gap-7">
            {plansLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[420px] animate-pulse rounded-2xl border border-[#E5C9A8]/30 bg-[#FAF3EA]/15"
                />
              ))
            ) : plans.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-[#E5C9A8]/30 bg-[#3B000B]/50 py-10 text-center font-body text-sm text-[#F5EBDD]/80">
                Membership plans are currently unavailable. Please check back shortly.
              </div>
            ) : (
              plans.map((plan) => {
                const features = Array.isArray(plan.features) ? plan.features : [];
                const unlimited = isUnlimitedPlan(plan);
                const theme = resolvePlanTheme(plan.color, plan.popular, unlimited);
                const photoLimit = Number(plan.price) > 0 ? 6 : 3;
                return (
                  <div
                    key={plan.id}
                    className={`relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 shadow-[0_16px_42px_rgba(0,0,0,0.38)] transition-transform duration-300 hover:-translate-y-1 sm:p-7 ${theme.cardBg} ${
                      unlimited
                        ? "plan-gold-glow ring-2 ring-[#F89F4D]"
                        : plan.popular
                          ? "ring-2 ring-[#F89F4D]"
                          : ""
                    }`}
                  >
                    {(unlimited || plan.popular) && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#F89F4D] px-3.5 py-0.5 font-ui text-[10px] font-bold uppercase tracking-wider text-[#2D090F] shadow-md">
                        {unlimited ? "Unlimited" : "Best Value"}
                      </span>
                    )}

                    <div>
                      <div className={`rounded-xl px-4 py-3 text-center ${theme.headerBg}`}>
                        <h3 className="font-heading text-xl font-bold text-[#F6DFC4]">
                          {plan.name}
                        </h3>
                        <div className="mt-1.5 flex items-baseline justify-center gap-1.5">
                          <span className="font-heading text-3xl font-bold text-[#F89F4D] sm:text-4xl">
                            ₹{Number(plan.price).toLocaleString("en-IN")}
                          </span>
                          <span className="font-body text-xs text-[#F5EBDD]/80">
                            / {formatPeriodValue(plan.period)}
                          </span>
                        </div>
                      </div>

                      {/* Exact Feature Counts */}
                      <div className="mt-3 grid grid-cols-2 gap-1.5 text-center">
                        <div className="rounded-xl border border-[#E5D7C6] bg-white/85 px-2 py-1.5">
                          <p className="font-heading text-xs font-bold text-[#740018]">
                            {formatQuotaValue(plan.contact_quota)}
                          </p>
                          <p className="font-ui text-[9px] font-semibold uppercase text-[#6E564C]">
                            Contact Views
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E5D7C6] bg-white/85 px-2 py-1.5">
                          <p className="font-heading text-xs font-bold text-[#740018]">
                            {formatQuotaValue(plan.message_quota)}
                          </p>
                          <p className="font-ui text-[9px] font-semibold uppercase text-[#6E564C]">
                            Chat Sends
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E5D7C6] bg-white/85 px-2 py-1.5">
                          <p className="font-heading text-xs font-bold text-[#740018]">
                            {formatQuotaValue(plan.credits)}
                          </p>
                          <p className="font-ui text-[9px] font-semibold uppercase text-[#6E564C]">
                            Interest Sends
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E5D7C6] bg-white/85 px-2 py-1.5">
                          <p className="font-heading text-xs font-bold text-[#740018]">
                            {photoLimit}
                          </p>
                          <p className="font-ui text-[9px] font-semibold uppercase text-[#6E564C]">
                            Photos
                          </p>
                        </div>
                      </div>

                      <div className="my-5 h-px bg-[#E5D7C6]" />

                      <ul className="space-y-2.5">
                        {features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 font-body text-xs text-[#3A2B24] sm:text-[13px]"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A47133]" />
                            <span>{feat}</span>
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
                      className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 font-ui text-xs font-semibold transition-all sm:py-3 sm:text-sm ${
                        plan.popular
                          ? "bg-[#740018] text-white shadow-md hover:bg-[#5C0013]"
                          : "border border-[#740018] text-[#740018] hover:bg-[#740018] hover:text-white"
                      }`}
                    >
                      {plan.price === 0 ? "Get Started" : `Choose ${plan.name}`}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* ══════════════════════  CTA BAND  ══════════════════════ */}
      <section className="relative overflow-hidden bg-[linear-gradient(90deg,#4A000E_0%,#740018_100%)] py-14 sm:py-16 lg:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{ backgroundImage: "url('/hero-bg.svg')", backgroundSize: "cover" }}
        />
        <img
          aria-hidden
          src="/1000329522.webp"
          alt=""
          className="pointer-events-none absolute bottom-0 left-0 hidden h-full w-auto select-none object-contain opacity-20 mix-blend-luminosity [mask-image:linear-gradient(to_right,black_40%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,black_40%,transparent_100%)] lg:block"
        />
        <div className="relative mx-auto flex max-w-[1000px] flex-col items-center px-4 text-center sm:px-6">
          <h2 className="font-heading text-2xl font-bold text-[#F5EBDD] sm:text-3xl lg:text-4xl">
            Your Forever Story Starts <span className="text-[#F89F4D]">Here</span>
          </h2>
          <p className="mt-3 max-w-xl font-body text-sm text-[#F5EBDD]/85 sm:text-base">
            Join millions of happy members who found their perfect match with Diya Matrimony — safe,
            verified and trusted.
          </p>
          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#F89F4D] px-8 py-3.5 font-ui text-sm font-semibold text-[#202020] shadow-lg transition-all hover:bg-[#e88f3d]"
            >
              Register Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-[#F5EBDD]/60 px-8 py-3.5 font-ui text-sm font-medium text-[#F5EBDD] transition-colors hover:border-[#F89F4D] hover:text-[#F89F4D]"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════  FOOTER  ══════════════════════ */}
      <footer className="bg-[#2A0A12] pt-12 pb-6 text-[#F5EBDD] sm:pt-16">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-9 w-auto" />
              <span className="font-heading text-lg font-semibold text-[#F5EBDD]">
                Diya Matrimony
              </span>
            </div>
            <p className="mt-3 font-body text-[13px] leading-relaxed text-[#F5EBDD]/65">
              Trusted by millions to find their perfect match. Safe, verified and made with love.
            </p>
            <div className="mt-4 flex gap-3 font-ui text-[11px] font-semibold text-[#F89F4D]">
              <span>MATCH</span>
              <span className="text-[#F5EBDD]/40">·</span>
              <span>CONNECT</span>
              <span className="text-[#F5EBDD]/40">·</span>
              <span>MARRY</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-ui text-xs font-bold uppercase tracking-[0.2em] text-[#F89F4D]">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 font-body text-[13px] text-[#F5EBDD]/75">
              <li>
                <Link to="/" className="transition-colors hover:text-[#F89F4D]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/browse" className="transition-colors hover:text-[#F89F4D]">
                  Profiles
                </Link>
              </li>
              <li>
                <Link to={"/about" as never} className="transition-colors hover:text-[#F89F4D]">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to={"/success-stories" as never}
                  className="transition-colors hover:text-[#F89F4D]"
                >
                  Success Stories
                </Link>
              </li>
              <li>
                <Link to={"/help" as never} className="transition-colors hover:text-[#F89F4D]">
                  Help
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-ui text-xs font-bold uppercase tracking-[0.2em] text-[#F89F4D]">
              Account
            </h4>
            <ul className="mt-4 space-y-2.5 font-body text-[13px] text-[#F5EBDD]/75">
              <li>
                <Link to="/login" className="transition-colors hover:text-[#F89F4D]">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#F89F4D]">
                  Register Free
                </Link>
              </li>
              <li>
                <Link to="/browse" className="transition-colors hover:text-[#F89F4D]">
                  Search Profiles
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="transition-colors hover:text-[#F89F4D]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-[#F89F4D]">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/refund" className="transition-colors hover:text-[#F89F4D]">
                  No Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-ui text-xs font-bold uppercase tracking-[0.2em] text-[#F89F4D]">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 font-body text-[13px] text-[#F5EBDD]/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F89F4D]" />
                12, Anna Salai, Chennai, Tamil Nadu 600002
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F89F4D]" />
                +91 98765 43210
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#F89F4D]" />
                support@diyamatrimony.com
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-[1200px] border-t border-[#F5EBDD]/15 px-4 pt-5 sm:px-6">
          <p className="text-center font-body text-xs text-[#F5EBDD]/55">
            © {new Date().getFullYear()} Diya Matrimony. All rights reserved.
          </p>
        </div>
      </footer>
      {token && (
        <PlanRequestModal
          plan={selectedPlan}
          token={token}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </>
  );
}

/* ── Reusable sub-components ── */

function SearchField({
  icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  return (
    <div ref={ref} className="relative flex flex-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center gap-2 rounded-2xl px-2 py-1 text-left transition-colors hover:bg-black/[.04] sm:gap-3 sm:px-3 sm:py-2 lg:rounded-full lg:px-4 lg:py-2"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFE3D3] text-[#740018] sm:h-9 sm:w-9 lg:h-10 lg:w-10">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 items-center justify-between gap-1">
          <span className="flex min-w-0 flex-col items-start text-left">
            <span className="block font-ui text-[10px] font-medium whitespace-nowrap text-[#846E65] sm:text-[11px]">
              {label}
            </span>
            <span className="block truncate text-[11px] font-bold text-[#202020] sm:text-sm">
              {value}
            </span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-[#846E65] transition-transform sm:h-4 sm:w-4 ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <ul className="absolute bottom-full left-0 right-0 z-50 mb-1 max-h-52 overflow-auto rounded-2xl border border-[#E9DACB] bg-white py-1 shadow-[0_16px_48px_rgba(0,0,0,0.25)]">
          {options.map((opt) => (
            <li key={opt}>
              <button
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`block w-full px-4 py-2 text-left font-body text-sm transition-colors ${
                  opt === value
                    ? "bg-[#F89F4D]/15 font-semibold text-[#740018]"
                    : "text-[#202020] hover:bg-[#FAF3EA]"
                }`}
              >
                {opt}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Divider() {
  return <div className="mx-2 h-px bg-[#E5D7C6] lg:mx-0 lg:h-9 lg:w-px lg:bg-[#DDCBB8]" />;
}

function TrustBadge({ icon, stat, label }: { icon: React.ReactNode; stat: string; label: string }) {
  return (
    <div className="flex items-center gap-1 sm:gap-3">
      <div className="shrink-0 text-[#F89F4D]">{icon}</div>
      <div className="leading-tight">
        <div className="font-ui text-[10px] font-bold text-[#F5EBDD] sm:text-base">{stat}</div>
        <div className="font-body text-[8px] whitespace-nowrap text-[#F5EBDD]/70 sm:text-[11px]">
          {label}
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: React.ReactNode;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5C9A8]/50 bg-[radial-gradient(circle_at_50%_28%,#FFF9F0_0%,#EFE2CF_58%,#D7C0AA_100%)] px-5 py-6 text-center shadow-[0_14px_38px_rgba(0,0,0,0.34)] transition-transform duration-300 hover:-translate-y-1 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      <div className="mb-3 flex items-center justify-center">{icon}</div>
      <h3 className="font-heading text-base font-bold leading-snug text-[#2D090F] sm:text-lg">
        {title}
      </h3>
      <p className="mt-2 max-w-[240px] font-body text-xs leading-relaxed text-[#4A3730] sm:text-[13px]">
        {description}
      </p>
    </div>
  );
}
