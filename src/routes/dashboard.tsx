import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  BookOpen,
  Bookmark,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Edit3,
  FileText,
  Headphones,
  Heart,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Music,
  Plane,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Users,
  X,
} from "lucide-react";
import { LogoMark, Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { apiRequest, apiUpload, resolveMedia } from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

type DashTab =
  | "overview"
  | "profile"
  | "interests"
  | "messages"
  | "saved"
  | "notifications"
  | "payments"
  | "tickets";

function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

function getInitialDashTab(): DashTab {
  if (typeof window === "undefined") return "overview";
  const raw = new URLSearchParams(window.location.search).get("tab");
  const valid: DashTab[] = [
    "overview",
    "profile",
    "interests",
    "messages",
    "saved",
    "notifications",
    "payments",
    "tickets",
  ];
  return raw && valid.includes(raw as DashTab) ? (raw as DashTab) : "overview";
}

function DashboardPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(getAuthToken);
  const [tab, setTab] = useState<DashTab>(getInitialDashTab);
  const [showDrawer, setShowDrawer] = useState(false);

  const handleLogout = async () => {
    try {
      if (token) await apiRequest("/auth/logout", { method: "POST", token });
    } catch {
      // ignore
    } finally {
      localStorage.removeItem("auth_token");
      setToken(null);
      navigate({ to: "/login" });
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
        <Navbar />
        <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
          <Sparkles className="h-10 w-10 text-[#740018]" />
          <h1 className="mt-3 font-heading text-2xl font-bold">Member Dashboard</h1>
          <p className="mt-1 text-sm text-[#6E564C]">
            Please sign in to view your matches, interests, messages, and profile.
          </p>
          <Link
            to="/login"
            className="mt-5 rounded-full bg-[#740018] px-8 py-2.5 font-ui text-sm font-semibold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const tabs: { key: DashTab; label: string; icon: typeof LayoutDashboard }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "profile", label: "My Profile", icon: User },
    { key: "interests", label: "Interests", icon: Heart },
    { key: "messages", label: "Messages", icon: MessageCircle },
    { key: "saved", label: "Saved", icon: Bookmark },
    { key: "notifications", label: "Alerts", icon: Bell },
    { key: "payments", label: "Plans & Payments", icon: CreditCard },
    { key: "tickets", label: "Support", icon: Headphones },
  ];

  return (
    <div className="flex min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      {/* Desktop Full-Height Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[linear-gradient(180deg,#4A000E_0%,#3B000B_100%)] p-5 text-[#F5EBDD] lg:flex">
        <div>
          <Link to="/" className="flex items-center gap-2.5 px-1">
            <LogoMark className="h-8 w-auto" />
            <div className="leading-none">
              <span className="block font-heading text-lg font-bold text-[#F5EBDD]">
                Diya Matrimony
              </span>
              <span className="mt-1 block font-ui text-[8px] font-semibold tracking-[0.25em] text-[#F89F4D]">
                MEMBER PORTAL
              </span>
            </div>
          </Link>

          <nav className="mt-8 space-y-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 font-ui text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#F89F4D] font-semibold text-[#2D090F] shadow-md"
                      : "text-[#F5EBDD]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/15 pt-4">
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F5EBDD]/25 py-2 font-ui text-xs font-semibold text-[#F5EBDD] transition-colors hover:border-[#F89F4D] hover:text-[#F89F4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F89F4D]/40 py-2 font-ui text-xs font-semibold text-[#F89F4D] transition-colors hover:bg-[#F89F4D] hover:text-[#2D090F]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area (Full Width on Desktop) */}
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        {/* Mobile Top Bar (matches matri-2.0 MemberTopbar structure in maroon/cream theme) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#EAD8C7] bg-[#4A000E] px-4 py-3 text-[#F5EBDD] shadow-sm lg:hidden">
          <Link to="/" className="flex items-center gap-2">
            <LogoMark className="h-7 w-auto" />
            <div className="leading-none">
              <span className="block font-heading text-base font-bold text-[#F6DFC4]">
                Diya Matrimony
              </span>
              <span className="mt-0.5 block font-ui text-[9px] font-semibold uppercase tracking-widest text-[#F89F4D]">
                {tabs.find((t) => t.key === tab)?.label ?? "Dashboard"}
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("notifications")}
              className={`rounded-full p-2 transition-colors ${
                tab === "notifications"
                  ? "bg-[#F89F4D] text-[#2D090F]"
                  : "text-[#F5EBDD]/85 hover:bg-white/10"
              }`}
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowDrawer(true)}
              className="rounded-lg p-1.5 text-[#F89F4D] hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </header>

        {/* Mobile Floating Bottom Navigation Bar */}
        <MobileBottomNav
          activeTab={
            tab === "messages"
              ? "messages"
              : tab === "profile"
                ? "profile"
                : "overview"
          }
          onSelectDashboardTab={(t) => setTab(t)}
        />

        {/* Mobile Slide-Over Drawer (More Features) */}
        {showDrawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              onClick={() => setShowDrawer(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <aside className="absolute inset-y-0 right-0 flex w-72 flex-col bg-[linear-gradient(180deg,#4A000E_0%,#3B000B_100%)] p-5 text-[#F5EBDD] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="font-heading text-lg font-bold text-[#F6DFC4]">
                  Member Menu
                </span>
                <button
                  type="button"
                  onClick={() => setShowDrawer(false)}
                  className="rounded-lg p-1 text-[#F5EBDD]/80 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => {
                        setTab(t.key);
                        setShowDrawer(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 font-ui text-sm font-medium ${
                        active
                          ? "bg-[#F89F4D] font-semibold text-[#2D090F]"
                          : "text-[#F5EBDD]/85 hover:bg-white/10"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {t.label}
                    </button>
                  );
                })}
              </nav>
              <div className="space-y-2 border-t border-white/15 pt-4">
                <Link
                  to="/"
                  onClick={() => setShowDrawer(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F5EBDD]/25 py-2 font-ui text-xs font-semibold text-[#F5EBDD]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Home
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F89F4D]/40 py-2 font-ui text-xs font-semibold text-[#F89F4D]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Desktop Top Bar */}
        <header className="hidden items-center justify-between border-b border-[#EAD8C7] bg-[#FAF3EA]/95 px-8 py-4 lg:flex">
          <div>
            <h1 className="font-heading text-2xl font-bold text-[#4A000E]">
              {tabs.find((t) => t.key === tab)?.label ?? "My Dashboard"}
            </h1>
            <p className="font-body text-xs text-[#6E564C]">
              Manage your profile, interests, conversations, and membership
            </p>
          </div>
          <Link
            to="/profiles"
            className="rounded-full bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white transition-colors hover:bg-[#5C0013]"
          >
            Explore Profiles
          </Link>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">
        {tab === "overview" && (
          <OverviewTab token={token} onGoProfile={() => setTab("profile")} onGoPlans={() => setTab("payments")} />
        )}
        {tab === "profile" && <ProfileTab token={token} />}
        {tab === "interests" && <InterestsTab token={token} />}
        {tab === "messages" && <MessagesTab token={token} />}
        {tab === "saved" && <SavedTab token={token} />}
        {tab === "notifications" && <NotificationsTab token={token} />}
        {tab === "payments" && <PaymentsTab token={token} />}
        {tab === "tickets" && <TicketsTab token={token} />}
        </main>
      </div>
    </div>
  );
}

function OverviewTab({
  token,
  onGoProfile,
  onGoPlans,
}: {
  token: string;
  onGoProfile: () => void;
  onGoPlans: () => void;
}) {
  const [recPage, setRecPage] = useState(1);

  const { data: dash, isLoading } = useQuery({
    queryKey: ["member-dashboard", token],
    queryFn: () => apiRequest<any>("/dashboard", { token }),
  });
  const { data: recommended } = useQuery({
    queryKey: ["member-recommended", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/members/recommended", { token }),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#EAD8C7]" />
        ))}
      </div>
    );
  }

  const user = dash?.user ?? {};
  const stats = dash?.stats ?? {};
  const matches = (dash?.matches?.length ? dash.matches : recommended?.data) ?? [];
  const completion = Number(user.profile_completion ?? 0);
  const perPage = 4;
  const totalPages = Math.max(1, Math.ceil(matches.length / perPage));
  const slice = matches.slice((recPage - 1) * perPage, recPage * perPage);

  return (
    <div className="space-y-6">
      {/* Welcome Banner (ported from matri-2.0 structure with 2027-matri maroon/gold theme) */}
      <div className="overflow-hidden rounded-3xl bg-[linear-gradient(90deg,#4A000E_0%,#740018_60%,#5C0012_100%)] p-6 text-[#F5EBDD] shadow-[0_14px_38px_rgba(74,0,14,0.22)] sm:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <img
              src={
                resolveMedia(user.photo) ||
                (user.gender?.toLowerCase() === "female"
                  ? "/avatar-female.png"
                  : "/avatar-male.png")
              }
              alt={user.name || "Member"}
              className="h-16 w-16 shrink-0 rounded-full border-2 border-[#F89F4D]/60 object-cover object-top shadow-md sm:h-20 sm:w-20"
            />
            <div>
              <p className="font-body text-xs text-[#F5EBDD]/80 sm:text-sm">Welcome back,</p>
              <h2 className="font-heading text-2xl font-bold text-[#F6DFC4] sm:text-3xl">
                {user.name || "Member"}
              </h2>
              <p className="mt-1 font-body text-xs text-[#F5EBDD]/85 sm:text-sm">
                You have <strong className="text-[#F89F4D]">{matches.length}</strong> matches
                available · Plan:{" "}
                <strong className="text-[#F89F4D]">{user.membership || "Free"}</strong> · Credits:{" "}
                <strong className="text-[#F89F4D]">{user.credits ?? 0}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoPlans}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F89F4D] px-6 py-2.5 font-ui text-xs font-semibold text-[#2D090F] shadow-md transition-colors hover:bg-[#E5A952] sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            {user.is_premium ? "Top-up Credits" : "Upgrade Plan"}
          </button>
        </div>
      </div>

      {/* Profile Completion Bar */}
      {completion < 100 && (
        <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-5 shadow-xs">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-heading text-base font-bold text-[#4A000E]">
                Profile Completion
              </p>
              <p className="font-body text-xs text-[#6E564C]">
                Complete profiles receive significantly more responses
              </p>
            </div>
            <span className="font-heading text-2xl font-bold text-[#740018]">
              {completion}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAD8C7]">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#740018_0%,#F89F4D_100%)] transition-all"
              style={{ width: `${Math.min(100, Math.max(0, completion))}%` }}
            />
          </div>
          <Link
            to="/complete-profile"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#740018] px-4 py-1.5 font-ui text-xs font-semibold text-[#740018] transition-colors hover:bg-[#740018] hover:text-white"
          >
            <Heart className="h-3.5 w-3.5" />
            Complete Profile
          </Link>
        </div>
      )}

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Profile Views", val: stats.profile_views ?? 0 },
          { label: "Interests Received", val: stats.interests_received ?? 0 },
          { label: "Interests Sent", val: stats.interests_sent ?? 0 },
          { label: "Messages", val: stats.messages ?? 0 },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs">
            <p className="font-ui text-xs font-medium text-[#6E564C]">{s.label}</p>
            <p className="mt-1 font-heading text-2xl font-bold text-[#740018] sm:text-3xl">
              {s.val}
            </p>
          </div>
        ))}
      </div>

      {/* Recommended Matches */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-[#4A000E]">
            Recommended Matches
          </h2>
          <Link
            to="/profiles"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A36A] bg-[#FDF9F4] px-4 py-1.5 font-ui text-xs font-semibold text-[#740018] hover:bg-[#EFE2CF]"
          >
            View all
          </Link>
        </div>

        {matches.length === 0 ? (
          <p className="mt-2 text-sm text-[#6E564C]">
            Explore{" "}
            <Link to="/profiles" className="font-semibold text-[#740018] underline">
              all profiles
            </Link>{" "}
            to find your match.
          </p>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {slice.map((m: any) => (
                <div
                  key={m.userId || m.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-2.5 shadow-xs transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/4.2] overflow-hidden rounded-xl bg-[#EFE2CF]">
                    <img
                      src={
                        resolveMedia(m.photo) ||
                        (m.gender === "male" ? "/avatar-male.png" : "/avatar-female.png")
                      }
                      alt={m.name}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAF3EA]/90 px-2.5 py-0.5 font-ui text-[10px] font-semibold text-[#4A000E]">
                      <Check className="h-2.5 w-2.5 text-[#A47133]" />
                      Verified
                    </span>
                  </div>
                  <div className="px-2 pb-2 pt-3 text-center">
                    <h3 className="font-heading text-base font-bold text-[#4A000E]">
                      {m.name}
                      {m.age ? `, ${m.age}` : ""}
                    </h3>
                    <p className="mt-0.5 truncate font-body text-xs text-[#6E564C]">
                      {[m.profession || m.education, m.city].filter(Boolean).join(", ") ||
                        "Verified Member"}
                    </p>
                    <Link
                      to="/profiles/$id"
                      params={{ id: String(m.userId || m.id) }}
                      className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-[#D4A36A] py-1.5 font-ui text-xs font-semibold text-[#5C2D16] transition-colors hover:border-[#E5A952] hover:bg-[#E5A952] hover:text-[#2D090F]"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={recPage <= 1}
                  onClick={() => setRecPage((p) => Math.max(1, p - 1))}
                  className="rounded-full border border-[#D4A36A] px-4 py-1.5 font-ui text-xs font-semibold text-[#4A000E] disabled:opacity-40"
                >
                  Prev
                </button>
                <span className="font-ui text-xs font-medium text-[#6E564C]">
                  {recPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={recPage >= totalPages}
                  onClick={() => setRecPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-full border border-[#D4A36A] px-4 py-1.5 font-ui text-xs font-semibold text-[#4A000E] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ProfileTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [bioExpanded, setBioExpanded] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["my-profile", token],
    queryFn: () => apiRequest<{ data?: any }>("/profile", { token }),
  });

  const member = data?.data ?? data ?? {};

  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [profession, setProfession] = useState("");
  const [education, setEducation] = useState("");
  const [income, setIncome] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/profile", {
      method: "PUT",
      token,
      body: {
        bio: bio || member.bio,
        city: city || member.city,
        profession: profession || member.profession,
        education: education || member.education,
        income: income || member.income,
      },
    });
    setSavedMsg("Profile updated!");
    setEditing(false);
    qc.invalidateQueries({ queryKey: ["my-profile"] });
    qc.invalidateQueries({ queryKey: ["member-dashboard"] });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-64 animate-pulse rounded-2xl bg-[#EAD8C7]" />
        <div className="h-40 animate-pulse rounded-2xl bg-[#EAD8C7]" />
      </div>
    );
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="max-w-2xl space-y-4 rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-6 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#740018]" />
            <h2 className="font-heading text-lg font-bold text-[#4A000E]">Edit My Profile</h2>
          </div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-full border border-[#D4A36A] px-3.5 py-1 font-ui text-xs font-semibold text-[#4A000E]"
          >
            Cancel
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-xs font-semibold text-[#6E564C]">Profession</label>
            <input
              type="text"
              defaultValue={member.profession ?? ""}
              onChange={(e) => setProfession(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-ui text-xs font-semibold text-[#6E564C]">Education</label>
            <input
              type="text"
              defaultValue={member.education ?? ""}
              onChange={(e) => setEducation(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-ui text-xs font-semibold text-[#6E564C]">Annual Income</label>
            <input
              type="text"
              defaultValue={member.income ?? ""}
              onChange={(e) => setIncome(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-ui text-xs font-semibold text-[#6E564C]">City</label>
            <input
              type="text"
              defaultValue={member.city ?? ""}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block font-ui text-xs font-semibold text-[#6E564C]">About Me</label>
          <textarea
            rows={4}
            defaultValue={member.bio ?? ""}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="rounded-full bg-[#740018] px-6 py-2.5 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
        >
          Save Changes
        </button>
      </form>
    );
  }

  const fallbackAvatar = member.gender === "male" ? "/avatar-male.png" : "/avatar-female.png";
  const photos = [member.photo, ...(member.gallery ?? [])]
    .map((p: string) => resolveMedia(p))
    .filter(Boolean);
  const displayPhotos = photos.length > 0 ? photos : [fallbackAvatar];
  const currentPhoto = displayPhotos[photoIdx % displayPhotos.length];

  return (
    <div className="space-y-4">
      {savedMsg && (
        <p className="rounded-xl bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
          {savedMsg}
        </p>
      )}

      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-7">
        {/* LEFT COLUMN (Photo + Summary + Edit Button + About Me) */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#4A000E] shadow-md">
            <img
              src={currentPhoto}
              alt={member.name || "My Profile"}
              className="h-full w-full object-cover object-top"
            />
            <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-0.5 font-ui text-[11px] font-medium text-white backdrop-blur-xs">
              {(photoIdx % displayPhotos.length) + 1} / {displayPhotos.length}
            </span>
            {displayPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setPhotoIdx((i) => (i - 1 + displayPhotos.length) % displayPhotos.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs hover:bg-black/65"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoIdx((i) => (i + 1) % displayPhotos.length)}
                  aria-label="Next photo"
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs hover:bg-black/65"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#3BA55C]">
                <Check className="h-2.5 w-2.5 text-white" />
              </span>
              <span>{member.verified !== false ? "Verified Profile" : "Member Profile"}</span>
              <ShieldCheck className="h-3.5 w-3.5 text-white/85" />
            </div>
          </div>

          {/* Summary Header */}
          <div className="pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-heading text-2xl font-bold text-[#2D090F]">
                    {member.name || "My Profile"}
                  </h2>
                  <BadgeCheck className="h-5 w-5 fill-[#E5A952] text-white" />
                </div>
                <p className="mt-0.5 font-body text-sm font-medium text-[#3A2B24]">
                  {[
                    member.age ? `${member.age} Years` : null,
                    member.height || null,
                    member.religion || null,
                  ]
                    .filter(Boolean)
                    .join("  •  ")}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-xs text-[#6E564C]">
                  {member.profession && (
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-[#846E65]" />
                      {member.profession}
                    </span>
                  )}
                  {member.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#846E65]" />
                      {member.city}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#740018] px-4 py-2 font-ui text-xs font-semibold text-white shadow-sm hover:bg-[#5C0013]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </button>
            </div>
          </div>

          {/* About Me (only when bio exists) */}
          {member.bio && (
            <div className="mt-4 rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#740018]" />
                <h3 className="border-b-2 border-[#740018]/70 pb-0.5 font-heading text-[15px] font-bold text-[#2D090F]">
                  About Me
                </h3>
              </div>
              <p
                className={`mt-2.5 font-body text-[13px] leading-relaxed text-[#4A3730] ${
                  bioExpanded ? "" : "line-clamp-3"
                }`}
              >
                {member.bio}
              </p>
              <div className="mt-1.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setBioExpanded((v) => !v)}
                  className="inline-flex items-center gap-1 font-ui text-[11px] font-semibold text-[#740018] hover:underline"
                >
                  {bioExpanded ? "Read Less" : "Read More"}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${bioExpanded ? "rotate-180" : ""}`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (Real DB fields only) */}
        <div className="mt-3.5 space-y-3.5 lg:col-span-7 lg:mt-0">
          <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#740018]" />
              <h3 className="font-heading text-[15px] font-bold text-[#2D090F]">Basic Details</h3>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
              {member.religion && <SelfDetailRow label="Religion" value={member.religion} />}
              {member.profession && <SelfDetailRow label="Occupation" value={member.profession} />}
              {member.community && <SelfDetailRow label="Community" value={member.community} />}
              {member.income && <SelfDetailRow label="Annual Income" value={member.income} />}
              {member.education && <SelfDetailRow label="Education" value={member.education} />}
              {(member.city || member.state) && (
                <SelfDetailRow
                  label="Location"
                  value={[member.city, member.state].filter(Boolean).join(", ")}
                />
              )}
              {member.motherTongue && (
                <SelfDetailRow label="Mother Tongue" value={member.motherTongue} />
              )}
              {member.maritalStatus && (
                <SelfDetailRow label="Marital Status" value={member.maritalStatus} />
              )}
              {member.height && <SelfDetailRow label="Height" value={member.height} />}
              {member.blood_group && (
                <SelfDetailRow label="Blood Group" value={member.blood_group} />
              )}
              {member.skinColour && (
                <SelfDetailRow label="Complexion" value={member.skinColour} />
              )}
            </div>
          </div>

          {member.family && (
            <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#740018]" />
                <h3 className="font-heading text-[15px] font-bold text-[#2D090F]">Family Details</h3>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                {member.family.father && (
                  <SelfDetailRow label="Father" value={member.family.father} />
                )}
                {member.family.mother && (
                  <SelfDetailRow label="Mother" value={member.family.mother} />
                )}
                {member.family.siblings && (
                  <SelfDetailRow label="Siblings" value={member.family.siblings} />
                )}
                {member.family.familyType && (
                  <SelfDetailRow label="Family Type" value={member.family.familyType} />
                )}
                {member.family.familyStatus && (
                  <SelfDetailRow label="Family Status" value={member.family.familyStatus} />
                )}
              </div>
            </div>
          )}

          {member.partnerPrefs && (
            <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-[#740018]" />
                <h3 className="font-heading text-[15px] font-bold text-[#2D090F]">Preferences</h3>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                {member.partnerPrefs.ageRange && (
                  <SelfDetailRow label="Age Range" value={member.partnerPrefs.ageRange} />
                )}
                {member.partnerPrefs.heightRange && (
                  <SelfDetailRow label="Height Range" value={member.partnerPrefs.heightRange} />
                )}
                {member.partnerPrefs.location && (
                  <SelfDetailRow label="Location" value={member.partnerPrefs.location} />
                )}
                {member.partnerPrefs.religion && (
                  <SelfDetailRow label="Religion" value={member.partnerPrefs.religion} />
                )}
                {member.partnerPrefs.community && (
                  <SelfDetailRow label="Community" value={member.partnerPrefs.community} />
                )}
                {member.partnerPrefs.education && (
                  <SelfDetailRow label="Education" value={member.partnerPrefs.education} />
                )}
                {member.partnerPrefs.profession && (
                  <SelfDetailRow label="Profession" value={member.partnerPrefs.profession} />
                )}
              </div>
            </div>
          )}

          {(member.phone || member.email) && (
            <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
              <h3 className="font-heading text-[15px] font-bold text-[#2D090F]">
                Contact Information
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                {member.phone && <SelfDetailRow label="Phone" value={member.phone} />}
                {member.email && <SelfDetailRow label="Email" value={member.email} />}
              </div>
            </div>
          )}

          <MyProfileUsageAndRequests token={token} />
        </div>
      </div>
    </div>
  );
}

function MyProfileUsageAndRequests({ token }: { token: string }) {
  const qc = useQueryClient();
  const { data: dash } = useQuery({
    queryKey: ["member-dashboard", token],
    queryFn: () => apiRequest<any>("/dashboard", { token }),
  });
  const { data: sentInterests } = useQuery({
    queryKey: ["interests-sent", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/interests/sent", { token }),
  });
  const { data: convsRaw } = useQuery({
    queryKey: ["conversations", token],
    queryFn: () => apiRequest<any>("/conversations", { token }),
  });
  const { data: contactReqsRaw } = useQuery({
    queryKey: ["contact-requests-received", token],
    queryFn: () => apiRequest<any>("/contact-requests/received", { token }),
  });

  const remainingContacts = dash?.user?.contact_quota ?? dash?.stats?.contact_quota ?? 0;
  const interestsSentCount = (sentInterests?.data ?? []).length;
  const chattedMembersCount = (Array.isArray(convsRaw) ? convsRaw : (convsRaw?.data ?? [])).length;
  const contactReqs: any[] = Array.isArray(contactReqsRaw) ? contactReqsRaw : (contactReqsRaw?.data ?? []);

  const respondContact = async (id: number, status: "accepted" | "rejected") => {
    await apiRequest(`/contact-requests/${id}/respond`, {
      method: "PUT",
      token,
      body: { status },
    });
    qc.invalidateQueries({ queryKey: ["contact-requests-received"] });
  };

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
        <h3 className="font-heading text-[15px] font-bold text-[#2D090F]">
          Account Activity & Remaining Quotas
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl border border-[#EAD8C7] bg-white p-3">
            <p className="font-heading text-xl font-bold text-[#740018]">{remainingContacts}</p>
            <p className="mt-0.5 font-ui text-[10px] font-semibold uppercase text-[#6E564C]">
              Remaining Contact Views
            </p>
          </div>
          <div className="rounded-xl border border-[#EAD8C7] bg-white p-3">
            <p className="font-heading text-xl font-bold text-[#740018]">{interestsSentCount}</p>
            <p className="mt-0.5 font-ui text-[10px] font-semibold uppercase text-[#6E564C]">
              Interests Sent
            </p>
          </div>
          <div className="rounded-xl border border-[#EAD8C7] bg-white p-3">
            <p className="font-heading text-xl font-bold text-[#740018]">{chattedMembersCount}</p>
            <p className="mt-0.5 font-ui text-[10px] font-semibold uppercase text-[#6E564C]">
              Chatted Members
            </p>
          </div>
        </div>
      </div>

      {contactReqs.length > 0 && (
        <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
          <h3 className="font-heading text-[15px] font-bold text-[#2D090F]">
            Contact View Requests
          </h3>
          <div className="mt-3 space-y-2">
            {contactReqs.map((req: any) => (
              <div
                key={req.id}
                className="flex items-center justify-between rounded-xl border border-[#EAD8C7] bg-white p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#2D090F]">
                    {req.requester?.name || `Member #${req.requester_id}`}
                  </p>
                  <p className="capitalize text-[#6E564C]">Status: {req.status}</p>
                </div>
                {req.status === "pending" && (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => respondContact(req.id, "accepted")}
                      className="rounded-full bg-green-600 px-3 py-1 font-ui text-[11px] font-semibold text-white"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respondContact(req.id, "rejected")}
                      className="rounded-full bg-red-600 px-3 py-1 font-ui text-[11px] font-semibold text-white"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SelfDetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="w-24 shrink-0 font-body text-[#846E65]">{label}</span>
      <span className="font-body text-[#846E65]">:</span>
      <span className="truncate font-ui font-semibold text-[#2D090F]">
        {value || "Not specified"}
      </span>
    </div>
  );
}

function InterestsTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const { data: received } = useQuery({
    queryKey: ["interests-received", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/interests/received", { token }),
  });
  const { data: sent } = useQuery({
    queryKey: ["interests-sent", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/interests/sent", { token }),
  });

  const respond = async (id: number, status: "accepted" | "rejected") => {
    await apiRequest(`/interests/${id}`, { method: "PUT", token, body: { status } });
    qc.invalidateQueries({ queryKey: ["interests-received"] });
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <h2 className="font-heading text-lg font-bold">Received Interests</h2>
        <div className="mt-3 space-y-2.5">
          {(received?.data ?? []).map((item: any) => (
            <div key={item.id} className="flex items-center justify-between rounded-xl bg-[#FAF3EA] p-3">
              <div>
                <p className="font-semibold text-sm">{item.sender?.name || `Member #${item.sender_id}`}</p>
                <p className="text-xs text-[#6E564C]">Status: {item.status}</p>
              </div>
              {item.status === "pending" && (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => respond(item.id, "accepted")}
                    className="rounded-full bg-green-600 p-1.5 text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => respond(item.id, "rejected")}
                    className="rounded-full bg-red-600 p-1.5 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
          {(received?.data ?? []).length === 0 && (
            <p className="text-xs text-[#846E65]">No received interests yet.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <h2 className="font-heading text-lg font-bold">Sent Interests</h2>
        <div className="mt-3 space-y-2.5">
          {(sent?.data ?? []).map((item: any) => (
            <div key={item.id} className="flex items-center justify-between rounded-xl bg-[#FAF3EA] p-3">
              <p className="font-semibold text-sm">{item.receiver?.name || `Member #${item.receiver_id}`}</p>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#740018]">
                {item.status}
              </span>
            </div>
          ))}
          {(sent?.data ?? []).length === 0 && (
            <p className="text-xs text-[#846E65]">No sent interests yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function getInitialChatTarget() {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const chatWith = params.get("chatWith");
  if (!chatWith) return null;
  return {
    userId: Number(chatWith),
    name: params.get("chatName") || `Member #${chatWith}`,
    photo: params.get("chatPhoto") || "",
  };
}

function MessagesTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [subTab, setSubTab] = useState<"chats" | "sent" | "received">("chats");
  const [draftTarget, setDraftTarget] = useState<{
    userId: number;
    name: string;
    photo: string;
  } | null>(getInitialChatTarget);
  const [activeConv, setActiveConv] = useState<number | string | null>(null);
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const [upgradePopupMsg, setUpgradePopupMsg] = useState<string | null>(null);

  const { data: dashData } = useQuery({
    queryKey: ["member-dashboard", token],
    queryFn: () => apiRequest<any>("/dashboard", { token }),
  });
  const isPremium = Boolean(dashData?.user?.is_premium || dashData?.user?.premium);

  const { data: convsRaw, isLoading: loadingConvs } = useQuery({
    queryKey: ["conversations", token],
    queryFn: () => apiRequest<any>("/conversations", { token }),
  });

  const { data: received } = useQuery({
    queryKey: ["interests-received", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/interests/received", { token }),
  });

  const { data: sent } = useQuery({
    queryKey: ["interests-sent", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/interests/sent", { token }),
  });

  const respondInterest = async (id: number, status: "accepted" | "rejected") => {
    await apiRequest(`/interests/${id}`, { method: "PUT", token, body: { status } });
    qc.invalidateQueries({ queryKey: ["interests-received"] });
  };

  const convs: any[] = Array.isArray(convsRaw) ? convsRaw : (convsRaw?.data ?? []);
  const matchedDraftConv =
    draftTarget && !activeConv
      ? convs.find((c) => Number(c.memberUserId) === draftTarget.userId)
      : null;
  const effectiveConvId = activeConv ?? matchedDraftConv?.id ?? null;

  const filteredConvs = convs.filter((c) => {
    const name = (c.memberName || c.other_user?.name || "").toLowerCase();
    return !search.trim() || name.includes(search.toLowerCase());
  });
  const selectedChat =
    convs.find((c) => c.id === effectiveConvId) ??
    (draftTarget
      ? {
          id: null,
          memberUserId: draftTarget.userId,
          memberName: draftTarget.name,
          memberPhoto: draftTarget.photo,
          online: false,
        }
      : null);

  const { data: msgsRaw, isLoading: loadingMsgs } = useQuery({
    queryKey: ["conv-messages", token, effectiveConvId],
    queryFn: () => apiRequest<any>(`/conversations/${effectiveConvId}/messages`, { token }),
    enabled: effectiveConvId !== null,
  });

  const msgs: any[] = Array.isArray(msgsRaw) ? msgsRaw : (msgsRaw?.data ?? []);
  const hasMyMessage = msgs.some((m) => m.from === "me");
  const hasTheirReply = msgs.some((m) => m.from === "them");
  const isWaitingForReplyLock = hasMyMessage && !hasTheirReply;

  const sendMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (isWaitingForReplyLock) {
      if (!isPremium) {
        setUpgradePopupMsg(
          "You sent 1 message. Waiting for their reply — or upgrade to Premium to continue chatting!",
        );
      }
      return;
    }

    try {
      if (effectiveConvId !== null) {
        await apiRequest(`/conversations/${effectiveConvId}/messages`, {
          method: "POST",
          token,
          body: { body: text, text },
        });
        setText("");
        qc.invalidateQueries({ queryKey: ["conv-messages", token, effectiveConvId] });
        qc.invalidateQueries({ queryKey: ["conversations", token] });
      } else if (draftTarget) {
        await apiRequest("/conversations/send-to-user", {
          method: "POST",
          token,
          body: { receiver_id: String(draftTarget.userId), text },
        });
        setText("");
        const updatedConvs = await qc.fetchQuery({
          queryKey: ["conversations", token],
          queryFn: () => apiRequest<any>("/conversations", { token }),
        });
        const list = Array.isArray(updatedConvs) ? updatedConvs : (updatedConvs?.data ?? []);
        const created = list.find((c: any) => Number(c.memberUserId) === draftTarget.userId);
        if (created) {
          setActiveConv(created.id);
          setDraftTarget(null);
        }
      }
    } catch (err: any) {
      if (!isPremium) {
        setUpgradePopupMsg(
          err?.message || "Upgrade to a Premium plan to continue chatting with members.",
        );
      }
    }
  };

  const sentList = sent?.data ?? [];
  const receivedList = received?.data ?? [];

  return (
    <div className="space-y-4">
      {/* 3 Sub-Tabs: Interests Sent, Interests Received, Chats */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#EAD8C7] bg-white p-2 shadow-xs">
        {[
          { key: "chats" as const, label: `Chats (${convs.length})` },
          { key: "received" as const, label: `Interest Received (${receivedList.length})` },
          { key: "sent" as const, label: `Interest Sent (${sentList.length})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setSubTab(item.key)}
            className={`flex-1 rounded-xl px-3 py-2 font-ui text-xs font-semibold transition-colors sm:flex-none sm:px-5 ${
              subTab === item.key
                ? "bg-[#740018] text-white shadow-xs"
                : "text-[#6E564C] hover:bg-[#FAF3EA] hover:text-[#4A000E]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {subTab === "sent" && (
        <div className="rounded-2xl border border-[#EAD8C7] bg-white p-5">
          <h2 className="font-heading text-lg font-bold text-[#4A000E]">Interests Sent</h2>
          <div className="mt-3 space-y-2.5">
            {sentList.map((item: any) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl bg-[#FAF3EA] p-3">
                <div>
                  <p className="font-semibold text-sm text-[#2D090F]">
                    {item.receiver?.name || `Member #${item.receiver_id}`}
                  </p>
                  {item.receiver_id && (
                    <Link
                      to="/profiles/$id"
                      params={{ id: String(item.receiver_id) }}
                      className="text-[11px] font-medium text-[#740018] hover:underline"
                    >
                      View Profile
                    </Link>
                  )}
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize text-[#740018]">
                  {item.status}
                </span>
              </div>
            ))}
            {sentList.length === 0 && (
              <p className="text-xs text-[#846E65]">No sent interests yet.</p>
            )}
          </div>
        </div>
      )}

      {subTab === "received" && (
        <div className="rounded-2xl border border-[#EAD8C7] bg-white p-5">
          <h2 className="font-heading text-lg font-bold text-[#4A000E]">Interests Received</h2>
          <div className="mt-3 space-y-2.5">
            {receivedList.map((item: any) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl bg-[#FAF3EA] p-3">
                <div>
                  <p className="font-semibold text-sm text-[#2D090F]">
                    {item.sender?.name || `Member #${item.sender_id}`}
                  </p>
                  <p className="text-xs capitalize text-[#6E564C]">Status: {item.status}</p>
                </div>
                {item.status === "pending" && (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => respondInterest(item.id, "accepted")}
                      className="rounded-full bg-green-600 p-1.5 text-white"
                      title="Accept"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => respondInterest(item.id, "rejected")}
                      className="rounded-full bg-red-600 p-1.5 text-white"
                      title="Decline"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
            {receivedList.length === 0 && (
              <p className="text-xs text-[#846E65]">No received interests yet.</p>
            )}
          </div>
        </div>
      )}

      {subTab === "chats" && (
        <div className="flex h-[calc(100vh-270px)] min-h-[420px] overflow-hidden rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] shadow-xs lg:h-[calc(100vh-230px)]">
      {/* Left Conversation List (hidden on mobile when a chat is open) */}
      <div
        className={`flex w-full flex-col border-r border-[#EAD8C7] bg-white md:w-80 lg:w-96 ${
          selectedChat !== null ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="border-b border-[#EAD8C7] p-3.5">
          <div className="flex items-center gap-2 rounded-xl border border-[#DECBB8] bg-[#FAF3EA]/70 px-3 py-2">
            <Search className="h-4 w-4 text-[#846E65]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations…"
              className="w-full bg-transparent text-xs text-[#2D090F] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="flex-1 divide-y divide-[#F2E6D9] overflow-y-auto">
          {loadingConvs ? (
            <p className="p-4 text-xs text-[#846E65]">Loading conversations…</p>
          ) : filteredConvs.length === 0 ? (
            <div className="p-6 text-center">
              <MessageCircle className="mx-auto h-8 w-8 text-[#D4A36A]" />
              <p className="mt-2 font-heading text-sm font-bold text-[#4A000E]">
                No conversations yet
              </p>
              <p className="mt-1 text-xs text-[#6E564C]">
                Send an interest or message a member from Profiles.
              </p>
            </div>
          ) : (
            filteredConvs.map((c) => {
              const name = c.memberName || c.other_user?.name || `Chat #${c.id}`;
              const photo = resolveMedia(c.memberPhoto || c.other_user?.photo) || "/avatar-female.png";
              const isSelected = activeConv === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConv(c.id)}
                  className={`flex w-full items-center gap-3 p-3.5 text-left transition-colors ${
                    isSelected ? "bg-[#FAF3EA]" : "hover:bg-[#FAF3EA]/60"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={photo}
                      alt={name}
                      className="h-11 w-11 rounded-full object-cover object-top"
                    />
                    {c.online && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-heading text-sm font-bold text-[#4A000E]">
                        {name}
                      </p>
                      {c.time && (
                        <span className="shrink-0 text-[10px] text-[#846E65]">{c.time}</span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate font-body text-xs text-[#6E564C]">
                      {c.lastMessage || "Tap to view messages"}
                    </p>
                  </div>
                  {Number(c.unread) > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F89F4D] px-1.5 font-ui text-[10px] font-bold text-[#2D090F]">
                      {c.unread}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Chat Thread */}
      <div
        className={`flex flex-1 flex-col bg-[#FAF3EA]/45 ${
          selectedChat === null ? "hidden md:flex" : "flex"
        }`}
      >
        {!selectedChat ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <MessageCircle className="h-10 w-10 text-[#D4A36A]" />
            <p className="mt-3 font-heading text-lg font-bold text-[#4A000E]">
              Select a Conversation
            </p>
            <p className="mt-1 text-xs text-[#6E564C]">
              Choose a member on the left to start chatting
            </p>
          </div>
        ) : (
          <>
            {/* Chat Header with View Profile link */}
            <div className="flex items-center justify-between gap-3 border-b border-[#EAD8C7] bg-white px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveConv(null);
                    setDraftTarget(null);
                  }}
                  className="rounded-lg p-1 text-[#740018] md:hidden"
                  aria-label="Back to chats"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <img
                  src={
                    resolveMedia(selectedChat.memberPhoto || selectedChat.other_user?.photo) ||
                    "/avatar-female.png"
                  }
                  alt={selectedChat.memberName || "Member"}
                  className="h-9 w-9 rounded-full object-cover object-top"
                />
                <div>
                  <p className="font-heading text-sm font-bold text-[#4A000E]">
                    {selectedChat.memberName || selectedChat.other_user?.name || `Chat #${selectedChat.id}`}
                  </p>
                  <p className="text-[11px] text-[#6E564C]">
                    {selectedChat.online ? "Online" : "Member"}
                  </p>
                </div>
              </div>

              {(selectedChat.memberUserId || selectedChat.other_user?.id) && (
                <Link
                  to="/profiles/$id"
                  params={{
                    id: String(selectedChat.memberUserId || selectedChat.other_user?.id),
                  }}
                  className="rounded-full border border-[#D4A36A] bg-[#FAF3EA] px-3 py-1 font-ui text-[11px] font-semibold text-[#4A000E] hover:bg-[#E5A952]"
                >
                  View Profile
                </Link>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {loadingMsgs ? (
                <p className="text-center text-xs text-[#846E65]">Loading messages…</p>
              ) : msgs.length === 0 ? (
                <p className="text-center text-xs text-[#846E65]">
                  No messages yet. Say hello!
                </p>
              ) : (
                msgs.map((m) => {
                  const isMe = m.from === "me";
                  return (
                    <div
                      key={m.id}
                      className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                          isMe
                            ? "rounded-br-xs bg-[#740018] text-white"
                            : "rounded-bl-xs border border-[#EAD8C7] bg-white text-[#2D090F]"
                        }`}
                      >
                        <p>{m.text || m.body || m.message}</p>
                        {m.time && (
                          <p
                            className={`mt-1 text-[10px] ${
                              isMe ? "text-white/70" : "text-[#846E65]"
                            }`}
                          >
                            {m.time}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Composer */}
            {isWaitingForReplyLock ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAD8C7] bg-[#FAF3EA] px-4 py-3 text-xs text-[#4A000E]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Lock className="h-3.5 w-3.5 text-[#740018]" />
                  1 message sent — chat is locked until they reply.
                </span>
                {!isPremium && (
                  <button
                    type="button"
                    onClick={() =>
                      setUpgradePopupMsg(
                        "Upgrade to Premium to unlock unlimited messaging with members.",
                      )
                    }
                    className="rounded-full bg-[#F89F4D] px-3 py-1 font-ui text-[11px] font-bold text-[#2D090F]"
                  >
                    Upgrade Premium
                  </button>
                )}
              </div>
            ) : (
              <form
                onSubmit={sendMsg}
                className="flex items-center gap-2 border-t border-[#EAD8C7] bg-white p-3"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type your message…"
                  className="flex-1 rounded-full border border-[#DECBB8] bg-[#FAF3EA]/60 px-4 py-2 text-xs text-[#2D090F] focus:border-[#F89F4D] focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#740018] text-white transition-colors hover:bg-[#5C0013]"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </>
        )}
      </div>
        </div>
      )}

      {/* Free User Upgrade to Premium Popup */}
      {upgradePopupMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[#E5C9A8] bg-[#FDF9F4] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F89F4D]/20 text-[#740018]">
              <Crown className="h-6 w-6" />
            </div>
            <h3 className="mt-3 font-heading text-lg font-bold text-[#4A000E]">
              Upgrade to Premium
            </h3>
            <p className="mt-1.5 font-body text-xs text-[#6E564C]">{upgradePopupMsg}</p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setUpgradePopupMsg(null)}
                className="flex-1 rounded-full border border-[#DECBB8] py-2 font-ui text-xs font-semibold text-[#6E564C]"
              >
                Later
              </button>
              <Link
                to="/pricing"
                className="flex-1 rounded-full bg-[#740018] py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
              >
                View Plans
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SavedTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["saved-profiles", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/saved", { token }),
  });

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {(data?.data ?? []).map((m: any) => (
        <div key={m.userId || m.id} className="rounded-2xl border border-[#E5D7C6] bg-white p-4">
          <h3 className="font-heading text-base font-bold">{m.name}</h3>
          <p className="text-xs text-[#6E564C]">{m.city || m.profession}</p>
          <div className="mt-3 flex gap-2">
            <Link
              to="/profiles/$id"
              params={{ id: String(m.userId || m.id) }}
              className="flex-1 rounded-full bg-[#740018] py-1.5 text-center font-ui text-xs font-semibold text-white"
            >
              View
            </Link>
            <button
              type="button"
              onClick={async () => {
                await apiRequest(`/saved/${m.userId || m.id}`, { method: "DELETE", token });
                qc.invalidateQueries({ queryKey: ["saved-profiles"] });
              }}
              className="rounded-full border border-red-300 px-3 py-1.5 text-xs text-red-600"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
      {(data?.data ?? []).length === 0 && (
        <p className="text-sm text-[#846E65]">No saved profiles yet.</p>
      )}
    </div>
  );
}

function NotificationsTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/notifications", { token }),
  });

  return (
    <div className="space-y-2.5">
      {(data?.data ?? []).map((n: any) => (
        <div
          key={n.id}
          className="flex items-center justify-between rounded-2xl border border-[#E5D7C6] bg-white p-4"
        >
          <p className="text-sm">{n.message || n.title || "Notification"}</p>
          {!n.read_at && (
            <button
              type="button"
              onClick={async () => {
                await apiRequest(`/notifications/${n.id}/read`, { method: "POST", token });
                qc.invalidateQueries({ queryKey: ["notifications"] });
              }}
              className="text-xs font-semibold text-[#740018] underline"
            >
              Mark read
            </button>
          )}
        </div>
      ))}
      {(data?.data ?? []).length === 0 && (
        <p className="text-sm text-[#846E65]">No notifications.</p>
      )}
    </div>
  );
}

function PaymentsTab({ token }: { token: string }) {
  const { data: plans } = useQuery({
    queryKey: ["public-plans"],
    queryFn: () => apiRequest<any[]>("/plans"),
  });
  const { data: payments } = useQuery({
    queryKey: ["my-payments", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/payments", { token }),
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {(Array.isArray(plans) ? plans : []).map((p: any) => (
          <div key={p.id} className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
            <h3 className="font-heading text-lg font-bold text-[#4A000E]">{p.name}</h3>
            <p className="mt-1 font-heading text-2xl font-bold text-[#740018]">
              ₹{Number(p.price).toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-[#6E564C]">{p.duration_days ?? 90} days</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <h2 className="font-heading text-lg font-bold">Payment History</h2>
        <div className="mt-3 space-y-2">
          {(payments?.data ?? []).map((pay: any) => (
            <div key={pay.id} className="flex justify-between rounded-xl bg-[#FAF3EA] p-3 text-xs">
              <span>Payment #{pay.id}</span>
              <span className="font-bold text-[#740018]">₹{pay.amount} · {pay.status}</span>
            </div>
          ))}
          {(payments?.data ?? []).length === 0 && (
            <p className="text-xs text-[#846E65]">No payments yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function TicketsTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [category, setCategory] = useState("General");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "Urgent">("Medium");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [customProfileId, setCustomProfileId] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [ticketMsg, setTicketMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data: myProfileData } = useQuery({
    queryKey: ["my-profile", token],
    queryFn: () => apiRequest<{ data?: any }>("/profile", { token }),
  });
  const myProfile = myProfileData?.data ?? myProfileData ?? {};
  const autoProfileId = myProfile.display_id || myProfile.id || "";
  const effectiveProfileId = customProfileId || autoProfileId;

  const { data } = useQuery({
    queryKey: ["my-tickets", token],
    queryFn: () => apiRequest<any>("/support-tickets", { token }),
  });

  const ticketList: any[] = Array.isArray(data) ? data : (data?.data ?? []);

  const quickFills = [
    {
      label: "Delete My Account",
      category: "Account",
      priority: "High" as const,
      subject: "Request to Delete My Account",
      message: `Hello Support Team,\nPlease permanently delete my matrimony account and profile (Profile ID: ${effectiveProfileId || "My Profile"}).`,
    },
    {
      label: "Payment / Plan Issue",
      category: "Billing",
      priority: "High" as const,
      subject: "Membership Plan / Payment Issue",
      message: `Hello Support Team,\nI need help with my membership plan/payment for Profile ID: ${effectiveProfileId || "My Profile"}.`,
    },
    {
      label: "Profile Verification",
      category: "Verification",
      priority: "Medium" as const,
      subject: "Profile Verification Request",
      message: `Hello Support Team,\nPlease review and verify my profile (Profile ID: ${effectiveProfileId || "My Profile"}).`,
    },
    {
      label: "Report a Member",
      category: "Safety",
      priority: "Urgent" as const,
      subject: "Report a Member Profile",
      message: "Hello Support Team,\nI would like to report a member profile. Details:\nProfile ID: ",
    },
  ];

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTicketMsg(null);
    try {
      if (screenshot) {
        const fd = new FormData();
        fd.append("category", category);
        fd.append("priority", priority);
        if (effectiveProfileId) fd.append("profile_id", String(effectiveProfileId));
        fd.append("subject", subject);
        fd.append("message", message);
        fd.append("screenshot", screenshot);
        await apiUpload("/support-tickets", fd, token);
      } else {
        await apiRequest("/support-tickets", {
          method: "POST",
          token,
          body: {
            category,
            priority,
            profile_id: effectiveProfileId || undefined,
            subject,
            message,
          },
        });
      }
      setSubject("");
      setMessage("");
      setScreenshot(null);
      setTicketMsg("Support ticket submitted!");
      qc.invalidateQueries({ queryKey: ["my-tickets"] });
    } catch (err: any) {
      setTicketMsg(err?.message || "Failed to submit ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={createTicket} className="space-y-3 rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-bold text-[#4A000E]">Create Support Ticket</h2>
          {autoProfileId && (
            <span className="rounded-full bg-[#FAF3EA] px-3 py-1 font-ui text-[11px] font-semibold text-[#740018]">
              My Profile ID: {autoProfileId}
            </span>
          )}
        </div>

        {/* Quick Fill Buttons */}
        <div>
          <p className="mb-1.5 font-ui text-[11px] font-semibold text-[#6E564C]">Quick Fill:</p>
          <div className="flex flex-wrap gap-1.5">
            {quickFills.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => {
                  setCategory(q.category);
                  setPriority(q.priority);
                  setSubject(q.subject);
                  setMessage(q.message);
                }}
                className="rounded-full border border-[#DECBB8] bg-[#FAF3EA] px-3 py-1 font-ui text-[11px] font-semibold text-[#4A000E] transition-colors hover:border-[#740018] hover:bg-[#740018] hover:text-white"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#DECBB8] bg-white px-2.5 py-2 text-xs"
            >
              <option value="General">General</option>
              <option value="Account">Account</option>
              <option value="Billing">Billing</option>
              <option value="Verification">Verification</option>
              <option value="Safety">Safety</option>
              <option value="Technical">Technical</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="w-full rounded-xl border border-[#DECBB8] bg-white px-2.5 py-2 text-xs"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
              Profile ID
            </label>
            <input
              type="text"
              value={customProfileId || autoProfileId}
              onChange={(e) => setCustomProfileId(e.target.value)}
              placeholder="e.g. DM1001"
              className="w-full rounded-xl border border-[#DECBB8] px-2.5 py-2 text-xs"
            />
          </div>
        </div>

        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your issue…"
          className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
        />

        <div>
          <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
            Screenshot (Optional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setScreenshot(e.target.files?.[0] ?? null)}
            className="block w-full text-xs text-[#6E564C]"
          />
          {screenshot && (
            <p className="mt-1 text-[11px] font-medium text-emerald-700">
              Attached: {screenshot.name}
            </p>
          )}
        </div>

        {ticketMsg && <p className="text-xs font-semibold text-[#740018]">{ticketMsg}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-[#740018] px-6 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit Ticket"}
        </button>
      </form>

      <div className="space-y-2.5 rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <h2 className="font-heading text-lg font-bold text-[#4A000E]">My Tickets</h2>
        {ticketList.map((t: any) => (
          <div key={t.id} className="space-y-1 rounded-xl bg-[#FAF3EA] p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#2D090F]">{t.subject}</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#740018]">
                {t.status}
              </span>
            </div>
            {t.category && <p className="text-[11px] text-[#846E65]">Category: {t.category}</p>}
            {t.admin_reply && (
              <p className="mt-1 rounded-lg bg-white p-2 text-[11px] text-[#4A000E]">
                <strong>Support Reply:</strong> {t.admin_reply}
              </p>
            )}
          </div>
        ))}
        {ticketList.length === 0 && (
          <p className="text-xs text-[#846E65]">No support tickets yet.</p>
        )}
      </div>
    </div>
  );
}
