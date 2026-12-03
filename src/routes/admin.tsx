import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Database,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LogoMark } from "@/components/layout/Navbar";
import {
  AdminSettingsTab,
  CmsTab,
  EnquiryAndTrafficTab,
  PlatformReportsTab,
  ReferenceDataTab,
  ReportsAndBulkTab,
  StaffAndRolesTab,
} from "@/components/admin/AdminExtraTabs";
import { PlanRequestsTab } from "@/components/admin/PlanRequestsTab";
import { MemberFormModal, type MemberFormInitial } from "@/components/admin/MemberFormModal";
import { PLAN_CARD_THEMES, type PlanThemeKey, formatPeriodValue, formatQuotaValue } from "@/lib/planThemes";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin")({
  component: AdminPanelPage,
});

type TabKey =
  | "dashboard"
  | "users"
  | "plans"
  | "planRequests"
  | "leads"
  | "payments"
  | "tickets"
  | "cms"
  | "reference"
  | "staff"
  | "bulk"
  | "reports"
  | "enquiry-traffic"
  | "settings";

type AdminUser = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  gender?: string | null;
  role: string;
  created_at?: string;
  profile?: {
    display_id?: string;
    age?: number | null;
    city?: string | null;
    religion?: string | null;
    premium?: boolean;
    verified?: boolean;
    featured?: boolean;
  } | null;
};

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "users", label: "Members", icon: Users },
  { key: "plans", label: "Packages", icon: Package },
  { key: "planRequests", label: "Plan Requests", icon: Crown },
  { key: "leads", label: "Leads", icon: UserPlus },
  { key: "payments", label: "Payments", icon: CreditCard },
  { key: "tickets", label: "Support", icon: Headphones },
  { key: "cms", label: "CMS", icon: FileText },
  { key: "reference", label: "Reference Data", icon: Database },
  { key: "staff", label: "Staff & Roles", icon: UserCog },
  { key: "bulk", label: "Bulk Upload", icon: Upload },
  { key: "reports", label: "Platform Reports", icon: BarChart3 },
  { key: "enquiry-traffic", label: "Enquiry & Traffic", icon: Activity },
  { key: "settings", label: "Settings", icon: Settings },
];

function getStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

function getInitialAdminParams() {
  if (typeof window === "undefined") {
    return { tab: "dashboard" as TabKey, requestId: null as number | null, planId: null as number | null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTab = params.get("tab") as TabKey | null;
  const reqId = Number(params.get("requestId"));
  const pId = Number(params.get("planId"));
  return {
    tab: rawTab || ("dashboard" as TabKey),
    requestId: Number.isFinite(reqId) && reqId > 0 ? reqId : null,
    planId: Number.isFinite(pId) && pId > 0 ? pId : null,
  };
}

function AdminPanelPage() {
  const initialParams = getInitialAdminParams();
  const [token, setToken] = useState<string | null>(getStoredToken);
  const [tab, setTab] = useState<TabKey>(initialParams.tab);
  const [highlightRequestId] = useState<number | null>(initialParams.requestId);
  const [defaultPlanId] = useState<number | null>(initialParams.planId);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    try {
      if (token) {
        await apiRequest("/auth/logout", { method: "POST", token });
      }
    } catch {
      // ignore logout error
    } finally {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_role");
      setToken(null);
    }
  };

  if (!token) {
    return (
      <AdminLoginScreen
        onSuccess={(newToken) => {
          localStorage.setItem("admin_token", newToken);
          localStorage.setItem("auth_token", newToken);
          localStorage.setItem("auth_role", "admin");
          setToken(newToken);
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`relative hidden shrink-0 flex-col bg-[linear-gradient(180deg,#4A000E_0%,#3B000B_100%)] text-[#F5EBDD] transition-[width] duration-300 ease-in-out lg:flex ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-6 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-[#F89F4D]/60 bg-[#4A000E] text-[#F89F4D] shadow-md transition-all duration-300 hover:scale-110 hover:bg-[#F89F4D] hover:text-[#2D090F]"
        >
          <ChevronLeft
            className={`h-3.5 w-3.5 transition-transform duration-300 ease-in-out ${
              collapsed ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>

        <SidebarContent
          tab={tab}
          collapsed={collapsed}
          onSelect={setTab}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed bottom-0 left-0 top-0 flex w-64 flex-col bg-[linear-gradient(180deg,#4A000E_0%,#3B000B_100%)] text-[#F5EBDD] shadow-2xl">
            <div className="flex justify-end px-4 pt-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1 text-[#F5EBDD]/80 hover:bg-white/10"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent
              tab={tab}
              onSelect={(t) => {
                setTab(t);
                setSidebarOpen(false);
              }}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          token={token}
          title={NAV_ITEMS.find((n) => n.key === tab)?.label ?? "Dashboard"}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6 lg:p-8">
          {tab === "dashboard" && <DashboardTab token={token} />}
          {tab === "users" && <UsersTab token={token} />}
          {tab === "plans" && <PlansTab token={token} />}
          {tab === "planRequests" && (
            <PlanRequestsTab
              token={token}
              isAdmin
              highlightRequestId={highlightRequestId}
              defaultPlanId={defaultPlanId}
            />
          )}
          {tab === "leads" && <LeadsTab token={token} />}
          {tab === "payments" && <PaymentsTab token={token} />}
          {tab === "tickets" && <TicketsTab token={token} />}
          {tab === "cms" && <CmsTab token={token} />}
          {tab === "reference" && <ReferenceDataTab token={token} />}
          {tab === "staff" && <StaffAndRolesTab token={token} />}
          {tab === "bulk" && <ReportsAndBulkTab token={token} />}
          {tab === "reports" && <PlatformReportsTab token={token} />}
          {tab === "enquiry-traffic" && <EnquiryAndTrafficTab token={token} />}
          {tab === "settings" && <AdminSettingsTab token={token} />}
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  tab,
  collapsed = false,
  onSelect,
  onLogout,
}: {
  tab: TabKey;
  collapsed?: boolean;
  onSelect: (t: TabKey) => void;
  onLogout: () => void;
}) {
  return (
    <div className={`flex flex-1 flex-col justify-between ${collapsed ? "p-3" : "p-5"}`}>
      <div>
        <Link
          to="/"
          className={`flex items-center ${collapsed ? "justify-center" : "gap-2.5 px-1"}`}
          title="Diya Matrimony"
        >
          <LogoMark className="h-8 w-auto shrink-0" />
          {!collapsed && (
            <div className="leading-none">
              <span className="block font-heading text-lg font-bold text-[#F5EBDD]">
                Diya Matrimony
              </span>
              <span className="mt-1 block font-ui text-[8px] font-semibold tracking-[0.25em] text-[#F89F4D]">
                ADMIN PANEL
              </span>
            </div>
          )}
        </Link>

        <nav className="mt-8 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => onSelect(item.key)}
                className={`flex w-full items-center rounded-xl py-2.5 font-ui text-sm font-medium transition-colors ${
                  collapsed ? "justify-center px-2" : "gap-3 px-3.5"
                } ${
                  active
                    ? "bg-[#F89F4D] font-semibold text-[#2D090F] shadow-md"
                    : "text-[#F5EBDD]/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span
                  className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
                    collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        title={collapsed ? "Logout" : undefined}
        onClick={onLogout}
        className={`mt-6 flex w-full items-center justify-center rounded-xl border border-[#F89F4D]/40 py-2.5 font-ui text-xs font-semibold text-[#F89F4D] transition-colors hover:bg-[#F89F4D] hover:text-[#2D090F] ${
          collapsed ? "px-2" : "gap-2"
        }`}
      >
        <LogOut className="h-4 w-4 shrink-0" />
        {!collapsed && <span>Logout</span>}
      </button>
    </div>
  );
}

function AdminHeader({
  token,
  title,
  onOpenMenu,
}: {
  token: string;
  title: string;
  onOpenMenu: () => void;
}) {
  const qc = useQueryClient();
  const { data: profile } = useQuery({
    queryKey: ["admin-profile", token],
    queryFn: () =>
      apiRequest<{ name: string; email: string; role: string }>("/admin/profile", {
        token,
      }),
  });

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E5D7C6] bg-[#FAF3EA]/95 px-4 py-3.5 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-1.5 text-[#740018] hover:bg-[#EFE2CF] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="font-heading text-xl font-bold text-[#4A000E] sm:text-2xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => qc.invalidateQueries()}
          title="Refresh data"
          className="rounded-full border border-[#DECBB8] bg-white p-2 text-[#740018] transition-colors hover:border-[#F89F4D]"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
        {profile && (
          <div className="hidden items-center gap-2.5 rounded-full border border-[#E5D7C6] bg-white px-3.5 py-1.5 sm:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#740018] font-ui text-xs font-bold text-[#F89F4D]">
              {profile.name.charAt(0).toUpperCase()}
            </span>
            <div className="leading-tight">
              <p className="font-ui text-xs font-semibold text-[#2D090F]">
                {profile.name}
              </p>
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#A47133]">
                {profile.role}
              </p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function AdminLoginScreen({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{
        token: string;
        user: { role: string };
      }>("/auth/login", {
        method: "POST",
        body: { login, password },
      });
      if (!["admin", "manager", "staff"].includes(res.user?.role)) {
        throw new Error("Admin, Manager, or Staff role required.");
      }
      onSuccess(res.token);
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#3B000B_0%,#5C0012_55%,#340009_100%)] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E5C9A8]/50 bg-[#FAF3EA] p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <LogoMark className="h-10 w-auto" />
          <h1 className="mt-3 font-heading text-2xl font-bold text-[#4A000E]">
            Admin Panel Sign In
          </h1>
          <p className="mt-1 font-body text-xs text-[#6E564C]">
            Sign in with your administrator credentials
          </p>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="flex items-center gap-2.5 rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5 focus-within:border-[#F89F4D]">
            <Mail className="h-4 w-4 text-[#846E65]" />
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              placeholder="Admin Email or Phone"
              className="w-full bg-transparent font-body text-sm text-[#202020] focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2.5 rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5 focus-within:border-[#F89F4D]">
            <Lock className="h-4 w-4 text-[#846E65]" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Password"
              className="w-full bg-transparent font-body text-sm text-[#202020] focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#740018] py-3 font-ui text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#5C0013] disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign In to Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────── TABS ─────────────────────────── */

function DashboardTab({ token }: { token: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-dashboard", token],
    queryFn: () =>
      apiRequest<{
        stats: {
          totalUsers: number;
          activeUsers: number;
          premiumUsers: number;
          revenue: number;
          newSignups: number;
          matches: number;
        };
        revenueChart: { month: string; revenue: number; signups: number }[];
        recentLeads: {
          id: number;
          name: string;
          phone?: string;
          email?: string;
          status?: string;
          source?: string;
        }[];
      }>("/admin/dashboard", { token }),
  });

  if (isLoading) return <LoadingCards count={6} />;
  if (error || !data) return <ErrorBox message={(error as Error)?.message} />;

  const cards = [
    { label: "Total Members", value: data.stats.totalUsers, icon: Users },
    { label: "Active (30d)", value: data.stats.activeUsers, icon: UserCheck },
    { label: "Premium Members", value: data.stats.premiumUsers, icon: Crown },
    {
      label: "Total Revenue",
      value: `₹${Number(data.stats.revenue || 0).toLocaleString("en-IN")}`,
      icon: TrendingUp,
    },
    { label: "New Signups Today", value: data.stats.newSignups, icon: UserPlus },
    { label: "Matches / Interests", value: data.stats.matches, icon: Sparkles },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-[#E5D7C6] bg-white p-4 shadow-xs sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-ui text-xs font-medium text-[#6E564C]">
                  {c.label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF3EA] text-[#740018]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-[#4A000E] sm:text-3xl">
                {c.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue & Signups Chart (ported from matri-2.0 uk-control.index) */}
      {data.revenueChart && data.revenueChart.length > 0 && (
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 shadow-xs">
          <h2 className="font-heading text-lg font-bold text-[#4A000E]">
            Revenue & Signups Trend
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenueChart}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#740018" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#740018" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAD8C7" />
                <XAxis dataKey="month" stroke="#6E564C" fontSize={12} />
                <YAxis stroke="#6E564C" fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#740018"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Leads */}
      <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 shadow-xs">
        <h2 className="font-heading text-lg font-bold text-[#4A000E]">Recent Leads</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E5D7C6] text-[#6E564C]">
                <th className="pb-2 font-ui font-semibold">Name</th>
                <th className="pb-2 font-ui font-semibold">Contact</th>
                <th className="pb-2 font-ui font-semibold">Source</th>
                <th className="pb-2 font-ui font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2E6D9]">
              {data.recentLeads.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-[#846E65]">
                    No recent leads
                  </td>
                </tr>
              ) : (
                data.recentLeads.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 font-medium text-[#2D090F]">{l.name}</td>
                    <td className="py-2.5 text-[#6E564C]">{l.phone || l.email || "—"}</td>
                    <td className="py-2.5 text-[#6E564C]">{l.source || "—"}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-[#FAF3EA] px-2.5 py-0.5 font-ui text-[11px] font-semibold text-[#740018]">
                        {l.status || "new"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function UsersTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [userSubTab, setUserSubTab] = useState<"all" | "featured">("all");
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("all");
  const [selected, setSelected] = useState<number[]>([]);
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users", token, userSubTab, search, gender, page],
    queryFn: () =>
      apiRequest<{
        data: AdminUser[];
        total?: number;
        last_page?: number;
        meta?: { total?: number; last_page?: number; current_page?: number };
        counts?: {
          all?: number;
          male?: number;
          female?: number;
          premium?: number;
          premium_male?: number;
          premium_female?: number;
        };
      }>("/admin/users", {
        token,
        params: {
          search,
          gender,
          featured: userSubTab === "featured" ? "yes" : undefined,
          page,
          per_page: 15,
        },
      }),
  });

  const { data: featuredCountData } = useQuery({
    queryKey: ["admin-users-featured-count", token],
    queryFn: () =>
      apiRequest<{ total?: number; meta?: { total?: number } }>("/admin/users", {
        token,
        params: { featured: "yes", per_page: 1 },
      }),
  });
  const featuredTotal = featuredCountData?.total ?? featuredCountData?.meta?.total ?? 0;

  const users = data?.data ?? [];
  const [actionErr, setActionErr] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const runBulk = async (endpoint: string) => {
    if (selected.length === 0) return;
    setActionErr(null);
    try {
      await apiRequest(endpoint, {
        method: "POST",
        token,
        body: { ids: selected, user_ids: selected },
      });
      setSelected([]);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["admin-users-featured-count"] });
    } catch (e: any) {
      setActionErr(e?.message || "Bulk action failed");
    }
  };

  const deleteUser = async (id: number) => {
    if (!window.confirm("Delete this member permanently?")) return;
    setActionErr(null);
    setDeletingId(id);
    try {
      await apiRequest(`/admin/users/${id}/delete`, { method: "POST", token });
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["admin-users-featured-count"] });
    } catch (e: any) {
      setActionErr(e?.message || "Failed to delete member");
    } finally {
      setDeletingId(null);
    }
  };

  const [userFormOpen, setUserFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberFormInitial | null>(null);

  const openCreateUser = () => {
    setEditingMember(null);
    setUserFormOpen(true);
  };

  const openEditUser = (u: any) => {
    const p = u.profile ?? {};
    setEditingMember({
      id: u.id,
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      gender: u.gender || "female",
      role: u.role || "member",
      dob: u.dob || p.dob || "",
      photo: p.photo || null,
      bio: p.bio || "",
      height: p.height || "",
      maritalStatus: p.marital_status || p.maritalStatus || "Never Married",
      blood_group: p.blood_group || "",
      skinColour: p.skin_colour || p.skinColour || "",
      smoking_status: p.smoking_status || "no",
      drinking_status: p.drinking_status || "no",
      religion: p.religion || "",
      community: p.community || "",
      motherTongue: p.mother_tongue || p.motherTongue || "Tamil",
      state: p.state || "",
      city: p.city || "",
      education: p.education || "",
      profession: p.profession || "",
      income: p.income || "",
      premium: Boolean(p.premium),
      verified: Boolean(p.verified),
      featured: Boolean(p.featured),
      planId: u.active_subscription?.plan_id ?? null,
    });
    setUserFormOpen(true);
  };

  const counts = data?.counts ?? {};
  const lastPage = data?.last_page ?? data?.meta?.last_page ?? 1;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-3.5 shadow-xs">
          <p className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#6E564C]">
            Male Members
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#4A000E]">
            {counts.male ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-3.5 shadow-xs">
          <p className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#6E564C]">
            Female Members
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#4A000E]">
            {counts.female ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#F89F4D]/50 bg-[#FDF9F4] p-3.5 shadow-xs">
          <p className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#740018]">
            Male Premium
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#740018]">
            {counts.premium_male ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#F89F4D]/50 bg-[#FDF9F4] p-3.5 shadow-xs">
          <p className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#740018]">
            Female Premium
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#740018]">
            {counts.premium_female ?? 0}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setUserSubTab("all");
            setPage(1);
            setSelected([]);
          }}
          className={`rounded-full px-4 py-1.5 font-ui text-xs font-semibold transition-colors ${
            userSubTab === "all"
              ? "bg-[#740018] text-white"
              : "border border-[#DECBB8] bg-white text-[#4A000E]"
          }`}
        >
          All Members
        </button>
        <button
          type="button"
          onClick={() => {
            setUserSubTab("featured");
            setPage(1);
            setSelected([]);
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-ui text-xs font-semibold transition-colors ${
            userSubTab === "featured"
              ? "bg-[#740018] text-white"
              : "border border-[#DECBB8] bg-white text-[#4A000E]"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-[#F89F4D]" />
          Featured Profiles ({featuredTotal})
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E5D7C6] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#DECBB8] bg-[#FAF3EA]/60 px-3 py-2">
          <Search className="h-4 w-4 text-[#846E65]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone, or ID…"
            className="w-full bg-transparent text-xs text-[#202020] focus:outline-none sm:text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreateUser}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#740018] px-3.5 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5E0013]"
          >
            <Plus className="h-3.5 w-3.5" /> New User
          </button>
          <select
            value={gender}
            onChange={(e) => {
              setGender(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 font-ui text-xs font-medium"
          >
            <option value="all">All Genders</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
          {selected.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => runBulk("/admin/users/bulk-verify")}
                className="inline-flex items-center gap-1 rounded-xl bg-[#740018] px-3 py-2 font-ui text-xs font-semibold text-white"
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                Verify ({selected.length})
              </button>
              <button
                type="button"
                onClick={() => runBulk("/admin/users/bulk-premium")}
                className="inline-flex items-center gap-1 rounded-xl bg-[#F89F4D] px-3 py-2 font-ui text-xs font-semibold text-[#2D090F]"
              >
                <Crown className="h-3.5 w-3.5" />
                Premium
              </button>
              <button
                type="button"
                onClick={() => runBulk("/admin/users/bulk-delete")}
                className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-2 font-ui text-xs font-semibold text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {isLoading && <LoadingCards count={3} />}
      {error && <ErrorBox message={(error as Error).message} />}
      {actionErr && <ErrorBox message={actionErr} />}

      {!isLoading && !error && (
        <div className="overflow-x-auto rounded-2xl border border-[#E5D7C6] bg-white shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E5D7C6] bg-[#FAF3EA]/70 text-[#6E564C]">
                <th className="p-3">
                  <input
                    type="checkbox"
                    checked={users.length > 0 && selected.length === users.length}
                    onChange={(e) =>
                      setSelected(e.target.checked ? users.map((u) => u.id) : [])
                    }
                    className="accent-[#740018]"
                  />
                </th>
                <th className="p-3 font-ui font-semibold">Member</th>
                <th className="p-3 font-ui font-semibold">Contact</th>
                <th className="p-3 font-ui font-semibold">Location</th>
                <th className="p-3 font-ui font-semibold">Status</th>
                <th className="p-3 text-right font-ui font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2E6D9]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAF3EA]/40">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(u.id)}
                      onChange={(e) =>
                        setSelected((prev) =>
                          e.target.checked ? [...prev, u.id] : prev.filter((id) => id !== u.id)
                        )
                      }
                      className="accent-[#740018]"
                    />
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-[#2D090F]">{u.name}</p>
                    <p className="text-[11px] text-[#846E65]">
                      {u.profile?.display_id || `#${u.id}`} · {u.gender || "—"}
                    </p>
                  </td>
                  <td className="p-3 text-[#6E564C]">
                    <p>{u.email}</p>
                    <p className="text-[11px]">{u.phone || "—"}</p>
                  </td>
                  <td className="p-3 text-[#6E564C]">{u.profile?.city || "—"}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {u.profile?.verified && (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                          Verified
                        </span>
                      )}
                      {u.profile?.premium && (
                        <span className="rounded-full bg-[#F89F4D]/25 px-2 py-0.5 text-[10px] font-semibold text-[#740018]">
                          Premium
                        </span>
                      )}
                      {u.profile?.featured && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/admin/users/${u.id}`, {
                            method: "PUT",
                            token,
                            body: { featured: !u.profile?.featured },
                          });
                          qc.invalidateQueries({ queryKey: ["admin-users"] });
                          qc.invalidateQueries({ queryKey: ["admin-users-featured-count"] });
                        }}
                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition-colors ${
                          u.profile?.featured
                            ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                            : "border border-[#DECBB8] text-[#6E564C] hover:bg-[#FAF3EA]"
                        }`}
                        title="Toggle Featured Profile"
                      >
                        {u.profile?.featured ? "Featured ★" : "Feature"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditUser(u)}
                        className="rounded-lg p-1.5 text-[#740018] hover:bg-[#FAF3EA]"
                        title="Edit user"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === u.id}
                        onClick={() => deleteUser(u.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40"
                        title="Delete member"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && !error && lastPage > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-full border border-[#D4A36A] bg-white px-4 py-1.5 font-ui text-xs font-semibold text-[#4A000E] disabled:opacity-40"
          >
            Prev
          </button>
          <span className="font-ui text-xs font-medium text-[#6E564C]">
            Page {page} of {lastPage}
          </span>
          <button
            type="button"
            disabled={page >= lastPage}
            onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
            className="rounded-full border border-[#D4A36A] bg-white px-4 py-1.5 font-ui text-xs font-semibold text-[#4A000E] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <MemberFormModal
        open={userFormOpen}
        token={token}
        mode="admin"
        initial={editingMember}
        onClose={() => setUserFormOpen(false)}
        onSaved={() => qc.invalidateQueries({ queryKey: ["admin-users"] })}
      />
    </div>
  );
}

type AdminPlan = {
  id: number;
  name: string;
  price: number;
  period?: string;
  color?: string | null;
  popular?: boolean;
  credits?: number;
  contact_quota?: number;
  message_quota?: number;
  image_upload_limit?: number;
  features?: string[];
  is_active?: boolean;
};

const PREBUILT_PLAN_FEATURES = [
  "Contact profile views",
  "Send interest to profiles",
  "Chat with matches",
  "Gallery access",
  "Profile highlights",
  "Until marriage",
];

function PlansTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [editingPlan, setEditingPlan] = useState<Partial<AdminPlan> | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("0");
  const [validityType, setValidityType] = useState<"days" | "months" | "unlimited">("months");
  const [validityCount, setValidityCount] = useState("3");
  const [credits, setCredits] = useState("0");
  const [contactQuota, setContactQuota] = useState("0");
  const [messageQuota, setMessageQuota] = useState("0");
  const [imageUploadLimit, setImageUploadLimit] = useState("6");
  const [cardColor, setCardColor] = useState<PlanThemeKey>("maroon");
  const [popular, setPopular] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [featuresText, setFeaturesText] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-plans", token],
    queryFn: () => apiRequest<AdminPlan[]>("/admin/plans", { token }),
  });

  const openNew = () => {
    setEditingPlan({});
    setName("");
    setPrice("1999");
    setValidityType("months");
    setValidityCount("3");
    setCredits("30");
    setContactQuota("30");
    setMessageQuota("100");
    setImageUploadLimit("6");
    setCardColor("maroon");
    setPopular(false);
    setIsActive(true);
    setFeaturesText("Unlimited Profile Views\n30 Verified Contact Numbers\nDirect Chat");
    setErr(null);
  };

  const openEdit = (p: AdminPlan) => {
    setEditingPlan(p);
    setName(p.name);
    setPrice(String(p.price ?? 0));
    const rawPeriod = String(p.period ?? "").trim();
    const lowerPeriod = rawPeriod.toLowerCase();
    if (rawPeriod === "-1" || lowerPeriod.includes("unlimited") || lowerPeriod.includes("until")) {
      setValidityType("unlimited");
      setValidityCount("1");
    } else if (/(\d+)\s*day/i.test(rawPeriod)) {
      const m = rawPeriod.match(/(\d+)\s*day/i);
      setValidityType("days");
      setValidityCount(m ? m[1] : "30");
    } else if (/(\d+)\s*year/i.test(rawPeriod)) {
      const m = rawPeriod.match(/(\d+)\s*year/i);
      setValidityType("months");
      setValidityCount(m ? String(Number(m[1]) * 12) : "12");
    } else {
      const m = rawPeriod.match(/(\d+)\s*month/i);
      setValidityType("months");
      setValidityCount(m ? m[1] : "3");
    }
    setCredits(String(p.credits ?? 0));
    setContactQuota(String(p.contact_quota ?? 0));
    setMessageQuota(String(p.message_quota ?? 0));
    setImageUploadLimit(String(p.image_upload_limit ?? 6));
    setCardColor((p.color && p.color in PLAN_CARD_THEMES ? p.color : "maroon") as PlanThemeKey);
    setPopular(Boolean(p.popular));
    setIsActive(p.is_active !== false);
    setFeaturesText(Array.isArray(p.features) ? p.features.join("\n") : "");
    setErr(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    const features = featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    const countNum = Math.max(1, Number(validityCount) || 1);
    const computedPeriod =
      validityType === "unlimited"
        ? "Unlimited"
        : validityType === "days"
          ? `${countNum} ${countNum === 1 ? "Day" : "Days"}`
          : `${countNum} ${countNum === 1 ? "Month" : "Months"}`;

    const payload = {
      name,
      price: Number(price) || 0,
      period: computedPeriod,
      color: cardColor,
      popular,
      credits: Number(credits) || 0,
      contact_quota: Number(contactQuota) || 0,
      message_quota: Number(messageQuota) || 0,
      image_upload_limit: Math.min(6, Math.max(0, Number(imageUploadLimit) || 6)),
      features: features.length > 0 ? features : [`${Number(credits) === -1 ? "Unlimited" : (credits || 0)} Interest Sends`],
      is_active: isActive,
    };

    try {
      if (editingPlan?.id) {
        await apiRequest(`/admin/plans/${editingPlan.id}`, {
          method: "PUT",
          token,
          body: payload,
        });
      } else {
        await apiRequest("/admin/plans", {
          method: "POST",
          token,
          body: payload,
        });
      }
      setEditingPlan(null);
      qc.invalidateQueries({ queryKey: ["admin-plans"] });
      qc.invalidateQueries({ queryKey: ["public-plans"] });
      qc.invalidateQueries({ queryKey: ["plans"] });
    } catch (error: any) {
      setErr(error.message || "Failed to save package");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <LoadingCards count={3} />;
  if (error) return <ErrorBox message={(error as Error).message} />;

  const plans = Array.isArray(data) ? data : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-body text-xs text-[#6E564C] sm:text-sm">
          Create, edit, set credits, and mark a package as <strong>Best Value</strong>
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white shadow-sm hover:bg-[#5C0013]"
        >
          <Plus className="h-4 w-4" />
          New Package
        </button>
      </div>

      {/* Create / Edit Package Form */}
      {editingPlan && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#F89F4D] bg-white p-5 shadow-md sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-[#4A000E]">
              {editingPlan.id ? `Edit Package: ${editingPlan.name}` : "Create New Package"}
            </h3>
            <button
              type="button"
              onClick={() => setEditingPlan(null)}
              className="rounded-lg p-1 text-[#6E564C] hover:bg-[#FAF3EA]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {err && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">{err}</p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                Package Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Gold"
                className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                Price (₹)
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                Validity Category & Count
              </label>
              <div className="mt-1 flex gap-2">
                <select
                  value={validityType}
                  onChange={(e) =>
                    setValidityType(e.target.value as "days" | "months" | "unlimited")
                  }
                  className="rounded-xl border border-[#DECBB8] bg-white px-2.5 py-2 text-sm"
                >
                  <option value="days">Day</option>
                  <option value="months">Month</option>
                  <option value="unlimited">Unlimited</option>
                </select>
                {validityType !== "unlimited" ? (
                  <input
                    type="number"
                    min={1}
                    required
                    value={validityCount}
                    onChange={(e) => setValidityCount(e.target.value)}
                    placeholder={validityType === "days" ? "Days" : "Months"}
                    className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
                  />
                ) : (
                  <div className="flex flex-1 items-center rounded-xl border border-[#DECBB8] bg-[#FAF3EA] px-3 py-2 text-xs font-semibold text-[#740018]">
                    Never Expires
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                Image Upload Limit <span className="font-normal text-[#846E65]">(Max 6)</span>
              </label>
              <input
                type="number"
                min={0}
                max={6}
                value={imageUploadLimit}
                onChange={(e) => setImageUploadLimit(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                Interest Sends <span className="font-normal text-[#846E65]">(-1 = Unlimited)</span>
              </label>
              <input
                type="number"
                min={-1}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                Contact Quota <span className="font-normal text-[#846E65]">(-1 = Unlimited)</span>
              </label>
              <input
                type="number"
                min={-1}
                value={contactQuota}
                onChange={(e) => setContactQuota(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                Message Quota <span className="font-normal text-[#846E65]">(-1 = Unlimited)</span>
              </label>
              <input
                type="number"
                min={-1}
                value={messageQuota}
                onChange={(e) => setMessageQuota(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-ui text-xs font-semibold text-[#6E564C]">
              Prebuilt Card Color
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.entries(PLAN_CARD_THEMES) as [PlanThemeKey, (typeof PLAN_CARD_THEMES)[PlanThemeKey]][]).map(
                ([key, theme]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCardColor(key)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-ui text-xs font-semibold transition-all ${
                      cardColor === key
                        ? "border-[#740018] bg-[#FAF3EA] text-[#4A000E] ring-2 ring-[#F89F4D]"
                        : "border-[#DECBB8] bg-white text-[#6E564C]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    {theme.label}
                  </button>
                ),
              )}
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#6E564C]">
              Prebuilt Features (click to add/remove)
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PREBUILT_PLAN_FEATURES.map((feat) => {
                const lines = featuresText
                  .split("\n")
                  .map((l) => l.trim())
                  .filter(Boolean);
                const selected = lines.some(
                  (l) => l.toLowerCase() === feat.toLowerCase(),
                );
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? lines.filter((l) => l.toLowerCase() !== feat.toLowerCase())
                        : [...lines, feat];
                      setFeaturesText(next.join("\n"));
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-ui text-xs font-semibold transition-colors ${
                      selected
                        ? "border-[#740018] bg-[#740018] text-white"
                        : "border-[#DECBB8] bg-[#FAF3EA] text-[#4A000E] hover:border-[#740018]"
                    }`}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {feat}
                  </button>
                );
              })}
            </div>

            <label className="mt-3 block font-ui text-xs font-semibold text-[#6E564C]">
              Features (one per line — manual text also supported)
            </label>
            <textarea
              rows={4}
              required
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="Select prebuilt features above or type custom features (one per line)…"
              className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#4A000E]">
              <input
                type="checkbox"
                checked={popular}
                onChange={(e) => setPopular(e.target.checked)}
                className="h-4 w-4 accent-[#740018]"
              />
              Mark as Best Value
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#4A000E]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#740018]"
              />
              Active
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#740018] px-6 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
            >
              {saving ? "Saving…" : editingPlan.id ? "Update Package" : "Create Package"}
            </button>
            <button
              type="button"
              onClick={() => setEditingPlan(null)}
              className="rounded-full border border-[#DECBB8] px-5 py-2 font-ui text-xs font-semibold text-[#6E564C]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Package Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => {
          const cardTheme =
            PLAN_CARD_THEMES[
              (p.color && p.color in PLAN_CARD_THEMES ? p.color : "maroon") as PlanThemeKey
            ];
          return (
          <div
            key={p.id}
            className={`relative flex flex-col justify-between rounded-2xl p-5 shadow-xs ${cardTheme.cardBg} ${
              p.popular ? "ring-2 ring-[#F89F4D]" : ""
            }`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-5 rounded-full bg-[#F89F4D] px-3 py-0.5 font-ui text-[10px] font-bold uppercase tracking-wider text-[#2D090F] shadow-xs">
                Best Value
              </span>
            )}
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: cardTheme.swatch }}
                    title={cardTheme.label}
                  />
                  <h3 className="font-heading text-lg font-bold text-[#4A000E]">{p.name}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="rounded-lg p-1.5 text-[#740018] hover:bg-[#FAF3EA]"
                    title="Edit package"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/admin/plans/${p.id}`, { method: "DELETE", token });
                      qc.invalidateQueries({ queryKey: ["admin-plans"] });
                    }}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete package"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <p className="font-heading text-2xl font-bold text-[#740018]">
                  ₹{Number(p.price).toLocaleString("en-IN")}
                </p>
                <span className="text-xs text-[#6E564C]">
                  / {formatPeriodValue(p.period)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-[#4A000E]">
                <span className="rounded-full bg-[#FAF3EA] px-2.5 py-0.5">
                  Photos: {p.image_upload_limit ?? 6}
                </span>
                <span className="rounded-full bg-[#FAF3EA] px-2.5 py-0.5">
                  Interests: {formatQuotaValue(p.credits)}
                </span>
                <span className="rounded-full bg-[#FAF3EA] px-2.5 py-0.5">
                  Contacts: {formatQuotaValue(p.contact_quota)}
                </span>
                <span className="rounded-full bg-[#FAF3EA] px-2.5 py-0.5">
                  Chats: {formatQuotaValue(p.message_quota)}
                </span>
              </div>
              {Array.isArray(p.features) && p.features.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-[#6E564C]">
                  {p.features.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}

function parseLeadMeta(notes?: { note?: string }[]) {
  const tags: string[] = [];
  let followUp = "";
  let convertedUserId = "";
  for (const n of notes || []) {
    const txt = n?.note || "";
    const tagMatches = txt.match(/\[TAG:([^\]]+)\]/g) || [];
    for (const m of tagMatches) {
      const val = m.slice(5, -1).trim();
      if (val && !tags.includes(val)) tags.push(val);
    }
    const fu = txt.match(/\[FOLLOWUP:([^\]]+)\]/);
    if (fu?.[1]) followUp = fu[1].trim();
    const uid = txt.match(/\[USER_ID:([^\]]+)\]/);
    if (uid?.[1]) convertedUserId = uid[1].trim();
  }
  return { tags, followUp, convertedUserId };
}

function LeadsTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [tagFilter, setTagFilter] = useState("");
  const [followUpFilter, setFollowUpFilter] = useState("");

  const [showAdd, setShowAdd] = useState(false);
  const [lName, setLName] = useState("");
  const [lPhone, setLPhone] = useState("");
  const [lEmail, setLEmail] = useState("");
  const [lSource, setLSource] = useState("Admin");
  const [lStatus, setLStatus] = useState("New");
  const [lTag, setLTag] = useState("");
  const [lFollowUp, setLFollowUp] = useState("");
  const [lAssignedTo, setLAssignedTo] = useState<string>("");
  const [noteInputs, setNoteInputs] = useState<Record<number, { tag: string; followUp: string; userId: string }>>({});

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-leads", token],
    queryFn: () => apiRequest<any>("/admin/leads", { token }),
  });

  const { data: staffData } = useQuery({
    queryKey: ["admin-staff", token],
    queryFn: () => apiRequest<any>("/admin/staff", { token }),
  });
  const staffOptions: any[] = Array.isArray(staffData) ? staffData : (staffData?.data ?? []);

  if (isLoading) return <LoadingCards count={3} />;
  if (error) return <ErrorBox message={(error as Error).message} />;

  const leads: any[] = Array.isArray(data) ? data : (data?.data ?? []);
  const filteredLeads = leads.filter((l) => {
    const meta = parseLeadMeta(l.notes);
    if (statusFilter !== "All" && l.status !== statusFilter) return false;
    if (sourceFilter !== "All" && (l.source || "Admin") !== sourceFilter) return false;
    if (tagFilter.trim() && !meta.tags.some((t) => t.toLowerCase().includes(tagFilter.toLowerCase()))) return false;
    if (followUpFilter && meta.followUp !== followUpFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (![l.name, l.phone, l.email, l.display_id].some((v) => String(v || "").toLowerCase().includes(q))) {
        return false;
      }
    }
    return true;
  });

  const createLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<any>("/admin/leads", {
      method: "POST",
      token,
      body: {
        name: lName,
        phone: lPhone,
        email: lEmail || null,
        source: lSource,
        status: lStatus,
        assigned_to: lAssignedTo ? Number(lAssignedTo) : null,
      },
    });
    const newId = res?.lead?.id;
    const parts = [];
    if (lTag.trim()) parts.push(`[TAG:${lTag.trim()}]`);
    if (lFollowUp) parts.push(`[FOLLOWUP:${lFollowUp}]`);
    if (newId && parts.length > 0) {
      await apiRequest(`/admin/leads/${newId}/notes`, {
        method: "POST",
        token,
        body: { note: parts.join(" ") },
      });
    }
    setLName("");
    setLPhone("");
    setLEmail("");
    setLTag("");
    setLFollowUp("");
    setLAssignedTo("");
    setShowAdd(false);
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  };

  const saveLeadMeta = async (leadId: number) => {
    const inp = noteInputs[leadId] || { tag: "", followUp: "", userId: "" };
    const parts = [];
    if (inp.tag?.trim()) parts.push(`[TAG:${inp.tag.trim()}]`);
    if (inp.followUp) parts.push(`[FOLLOWUP:${inp.followUp}]`);
    if (inp.userId?.trim()) parts.push(`[USER_ID:${inp.userId.trim()}]`);
    if (parts.length === 0) return;
    await apiRequest(`/admin/leads/${leadId}/notes`, {
      method: "POST",
      token,
      body: { note: parts.join(" ") },
    });
    if (inp.userId?.trim()) {
      await apiRequest(`/admin/leads/${leadId}`, {
        method: "PUT",
        token,
        body: { status: "Converted" },
      });
    }
    setNoteInputs((p) => ({ ...p, [leadId]: { tag: "", followUp: "", userId: "" } }));
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5D7C6] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, ID…"
            className="rounded-xl border border-[#DECBB8] px-3 py-1.5 text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#DECBB8] bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="All">All Status</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Converted">Converted</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-xl border border-[#DECBB8] bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="All">All Sources</option>
            <option value="Self">Self</option>
            <option value="Admin">Admin</option>
            <option value="Website">Website</option>
          </select>
          <input
            type="text"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            placeholder="Filter by tag…"
            className="w-28 rounded-xl border border-[#DECBB8] px-2.5 py-1.5 text-xs"
          />
          <input
            type="date"
            value={followUpFilter}
            onChange={(e) => setFollowUpFilter(e.target.value)}
            className="rounded-xl border border-[#DECBB8] px-2.5 py-1.5 text-xs"
            title="Filter by follow-up date"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1 rounded-xl bg-[#740018] px-3.5 py-2 font-ui text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add Lead
        </button>
      </div>

      {showAdd && (
        <form onSubmit={createLead} className="grid gap-2.5 rounded-2xl border border-[#E5D7C6] bg-white p-4 sm:grid-cols-3">
          <input required type="text" value={lName} onChange={(e) => setLName(e.target.value)} placeholder="Name" className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs" />
          <input required type="tel" value={lPhone} onChange={(e) => setLPhone(e.target.value)} placeholder="Mobile Number" className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs" />
          <input type="email" value={lEmail} onChange={(e) => setLEmail(e.target.value)} placeholder="Email (optional)" className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs" />
          <select value={lSource} onChange={(e) => setLSource(e.target.value)} className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs">
            <option value="Admin">Added By: Admin</option>
            <option value="Self">Added By: Self</option>
            <option value="Website">Source: Website</option>
          </select>
          <select value={lStatus} onChange={(e) => setLStatus(e.target.value)} className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs">
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Converted">Converted</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select value={lAssignedTo} onChange={(e) => setLAssignedTo(e.target.value)} className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs">
            <option value="">Assign to Staff (Optional)</option>
            {staffOptions.map((s: any) => (
              <option key={s.id} value={s.id}>
                Staff: {s.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2 sm:col-span-2">
            <input type="text" value={lTag} onChange={(e) => setLTag(e.target.value)} placeholder="Tag (e.g. Hot)" className="flex-1 rounded-xl border border-[#DECBB8] px-3 py-2 text-xs" />
            <input type="date" value={lFollowUp} onChange={(e) => setLFollowUp(e.target.value)} className="rounded-xl border border-[#DECBB8] px-2 py-2 text-xs" title="Follow-up date" />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button type="submit" className="rounded-xl bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white">
              Save Lead
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E5D7C6] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5D7C6] bg-[#FAF3EA]/70 text-[#6E564C]">
              <th className="p-3 font-ui font-semibold">Lead & Source</th>
              <th className="p-3 font-ui font-semibold">Contact</th>
              <th className="p-3 font-ui font-semibold">Tags & Follow-up</th>
              <th className="p-3 font-ui font-semibold">Status & Converted ID</th>
              <th className="p-3 font-ui font-semibold">Quick Tag / Follow-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2E6D9]">
            {filteredLeads.map((l: any) => {
              const meta = parseLeadMeta(l.notes);
              const inp = noteInputs[l.id] || { tag: "", followUp: "", userId: "" };
              return (
                <tr key={l.id}>
                  <td className="p-3">
                    <span className="mb-0.5 inline-block rounded bg-[#740018]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#740018]">
                      {l.display_id}
                    </span>
                    <p className="font-semibold text-[#2D090F]">{l.name}</p>
                    <div className="mt-0.5 flex flex-wrap gap-1">
                      <span className="inline-block rounded-full bg-[#FAF3EA] px-2 py-0.5 text-[10px] font-semibold text-[#740018]">
                        {l.source || "Admin"}
                      </span>
                      {l.assigned_staff?.name && (
                        <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Staff: {l.assigned_staff.name}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-[#6E564C]">
                    <p>{l.phone || "—"}</p>
                    <p className="text-[11px]">{l.email || "—"}</p>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {meta.tags.map((t) => (
                        <span key={t} className="rounded-full bg-[#F89F4D]/25 px-2 py-0.5 text-[10px] font-semibold text-[#740018]">
                          #{t}
                        </span>
                      ))}
                      {meta.followUp && (
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                          Follow-up: {meta.followUp}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <select
                      value={l.status || "New"}
                      onChange={async (e) => {
                        await apiRequest(`/admin/leads/${l.id}`, {
                          method: "PUT",
                          token,
                          body: { status: e.target.value },
                        });
                        qc.invalidateQueries({ queryKey: ["admin-leads"] });
                      }}
                      className="rounded-lg border border-[#DECBB8] bg-white px-2 py-1 text-[11px] font-semibold text-[#740018]"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Converted">Converted</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    {meta.convertedUserId && (
                      <div className="mt-1">
                        <Link
                          to="/profiles/$id"
                          params={{ id: meta.convertedUserId }}
                          className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 hover:underline"
                        >
                          Profile #{meta.convertedUserId} →
                        </Link>
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-1">
                      <input
                        type="text"
                        placeholder="Tag"
                        value={inp.tag}
                        onChange={(e) =>
                          setNoteInputs((p) => ({ ...p, [l.id]: { ...inp, tag: e.target.value } }))
                        }
                        className="w-20 rounded-lg border border-[#DECBB8] px-2 py-1 text-[11px]"
                      />
                      <input
                        type="date"
                        value={inp.followUp}
                        onChange={(e) =>
                          setNoteInputs((p) => ({ ...p, [l.id]: { ...inp, followUp: e.target.value } }))
                        }
                        className="rounded-lg border border-[#DECBB8] px-1.5 py-1 text-[11px]"
                      />
                      <input
                        type="text"
                        placeholder="User ID"
                        value={inp.userId}
                        onChange={(e) =>
                          setNoteInputs((p) => ({ ...p, [l.id]: { ...inp, userId: e.target.value } }))
                        }
                        className="w-20 rounded-lg border border-[#DECBB8] px-2 py-1 text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => saveLeadMeta(l.id)}
                        className="rounded-lg bg-[#740018] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Save
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentsTab({ token }: { token: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-payments", token],
    queryFn: () =>
      apiRequest<{
        data?: { id: number; amount: number; status: string; created_at?: string; user?: { name: string } }[];
      }>("/admin/payments", { token }),
  });

  if (isLoading) return <LoadingCards count={3} />;
  if (error) return <ErrorBox message={(error as Error).message} />;

  const payments = Array.isArray(data) ? data : (data?.data ?? []);

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E5D7C6] bg-white shadow-xs">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-[#E5D7C6] bg-[#FAF3EA]/70 text-[#6E564C]">
            <th className="p-3 font-ui font-semibold">ID</th>
            <th className="p-3 font-ui font-semibold">Member</th>
            <th className="p-3 font-ui font-semibold">Amount</th>
            <th className="p-3 font-ui font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F2E6D9]">
          {payments.map((p: any) => (
            <tr key={p.id}>
              <td className="p-3 text-[#6E564C]">#{p.id}</td>
              <td className="p-3 font-medium text-[#2D090F]">{p.user?.name || "Member"}</td>
              <td className="p-3 font-semibold text-[#740018]">
                ₹{Number(p.amount).toLocaleString("en-IN")}
              </td>
              <td className="p-3">
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-semibold text-green-800">
                  {p.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TicketsTab({ token }: { token: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-tickets", token],
    queryFn: () =>
      apiRequest<{
        data?: { id: number; subject: string; status: string; priority?: string }[];
      }>("/admin/support-tickets", { token }),
  });

  if (isLoading) return <LoadingCards count={3} />;
  if (error) return <ErrorBox message={(error as Error).message} />;

  const tickets = Array.isArray(data) ? data : (data?.data ?? []);

  return (
    <div className="space-y-3">
      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-8 text-center text-sm text-[#846E65]">
          No support tickets found.
        </div>
      ) : (
        tickets.map((t: any) => (
          <div
            key={t.id}
            className="flex items-center justify-between rounded-2xl border border-[#E5D7C6] bg-white p-4 shadow-xs"
          >
            <div>
              <h3 className="font-heading text-base font-bold text-[#4A000E]">
                {t.subject}
              </h3>
              <p className="mt-0.5 font-body text-xs text-[#6E564C]">
                Ticket #{t.id} · Priority: {t.priority || "normal"}
              </p>
            </div>
            <span className="rounded-full bg-[#FAF3EA] px-3 py-1 font-ui text-xs font-semibold text-[#740018]">
              {t.status}
            </span>
          </div>
        ))
      )}
    </div>
  );
}

function LoadingCards({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#EAD8C7]" />
      ))}
    </div>
  );
}

function ErrorBox({ message }: { message?: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
      {message || "Failed to load admin data."}
    </div>
  );
}
