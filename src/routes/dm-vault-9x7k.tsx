import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Activity,
  BadgeCheck,
  BarChart3,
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
import { apiGet, apiRequest } from "@/lib/api";

export const Route = createFileRoute("/dm-vault-9x7k")({
  component: AdminPanelPage,
});

type TabKey =
  | "dashboard"
  | "users"
  | "plans"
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
  } | null;
};

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "users", label: "Members", icon: Users },
  { key: "plans", label: "Packages", icon: Package },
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

function AdminPanelPage() {
  const [token, setToken] = useState<string | null>(getStoredToken);
  const [tab, setTab] = useState<TabKey>("dashboard");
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
      setToken(null);
    }
  };

  if (!token) {
    return (
      <AdminLoginScreen
        onSuccess={(newToken) => {
          localStorage.setItem("admin_token", newToken);
          setToken(newToken);
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-[#ffffff] text-[#111111]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`relative hidden shrink-0 flex-col bg-[linear-gradient(180deg,#111111_0%,#111111_100%)] text-[#ffffff] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[width] lg:flex ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-6 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-[#FFC107]/60 bg-[#111111] text-[#FFC107] shadow-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:bg-[#FFC107] hover:text-[#111111]"
        >
          <ChevronLeft
            className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>

        <div className="flex flex-1 flex-col overflow-hidden">
          <SidebarContent
            tab={tab}
            collapsed={collapsed}
            onSelect={setTab}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed bottom-0 left-0 top-0 flex w-64 flex-col bg-[linear-gradient(180deg,#111111_0%,#111111_100%)] text-[#ffffff] shadow-2xl">
            <div className="flex justify-end px-4 pt-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1 text-[#ffffff]/80 hover:bg-white/10"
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
    <div className="flex flex-1 flex-col justify-between p-3.5">
      <div>
        <Link
          to="/"
          className="flex items-center px-1.5"
          title="Diya Matrimony"
        >
          <LogoMark className="h-8 w-auto shrink-0" />
          <div
            className={`overflow-hidden whitespace-nowrap leading-none transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed
                ? "ml-0 max-w-0 -translate-x-2 opacity-0"
                : "ml-2.5 max-w-[180px] translate-x-0 opacity-100"
            }`}
          >
            <span className="block font-heading text-lg font-bold text-[#ffffff]">
              Diya Matrimony
            </span>
            <span className="mt-1 block font-ui text-[8px] font-semibold tracking-[0.25em] text-[#FFC107]">
              ADMIN PANEL
            </span>
          </div>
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
                className={`flex w-full items-center rounded-xl px-3.5 py-2.5 font-ui text-sm font-medium transition-colors duration-200 ${
                  active
                    ? "bg-[#FFC107] font-semibold text-[#111111] shadow-md"
                    : "text-[#ffffff]/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span
                  className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    collapsed
                      ? "ml-0 max-w-0 -translate-x-2 opacity-0"
                      : "ml-3 max-w-[180px] translate-x-0 opacity-100"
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
        className="mt-6 flex w-full items-center justify-center rounded-xl border border-[#FFC107]/40 px-3 py-2.5 font-ui text-xs font-semibold text-[#FFC107] transition-colors duration-200 hover:bg-[#FFC107] hover:text-[#111111]"
      >
        <LogOut className="h-4 w-4 shrink-0" />
        <span
          className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            collapsed
              ? "ml-0 max-w-0 -translate-x-1 opacity-0"
              : "ml-2 max-w-[100px] translate-x-0 opacity-100"
          }`}
        >
          Logout
        </span>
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
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#FFF8DB] bg-[#ffffff]/95 px-4 py-3.5 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-1.5 text-[#111111] hover:bg-[#FFF8DB] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="font-heading text-xl font-bold text-[#111111] sm:text-2xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => qc.invalidateQueries()}
          title="Refresh data"
          className="rounded-full border border-[#E5E5E5] bg-white p-2 text-[#111111] transition-colors hover:border-[#FFC107]"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
        {profile && (
          <div className="hidden items-center gap-2.5 rounded-full border border-[#FFF8DB] bg-white px-3.5 py-1.5 sm:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] font-ui text-xs font-bold text-[#FFC107]">
              {profile.name.charAt(0).toUpperCase()}
            </span>
            <div className="leading-tight">
              <p className="font-ui text-xs font-semibold text-[#111111]">
                {profile.name}
              </p>
              <p className="font-ui text-[10px] uppercase tracking-wider text-[#111111]">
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
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#111111_0%,#111111_55%,#111111_100%)] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#FFF8DB]/50 bg-[#ffffff] p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <LogoMark className="h-10 w-auto" />
          <h1 className="mt-3 font-heading text-2xl font-bold text-[#111111]">
            Admin Panel Sign In
          </h1>
          <p className="mt-1 font-body text-xs text-[#111111]">
            Sign in with your administrator credentials
          </p>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="flex items-center gap-2.5 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 focus-within:border-[#FFC107]">
            <Mail className="h-4 w-4 text-[#111111]" />
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              placeholder="Admin Email or Phone"
              className="w-full bg-transparent font-body text-sm text-[#111111] focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2.5 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 focus-within:border-[#FFC107]">
            <Lock className="h-4 w-4 text-[#111111]" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Password"
              className="w-full bg-transparent font-body text-sm text-[#111111] focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#111111] py-3 font-ui text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#111111] disabled:opacity-60"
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
              className="rounded-2xl border border-[#FFF8DB] bg-white p-4 shadow-xs sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-ui text-xs font-medium text-[#111111]">
                  {c.label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffffff] text-[#111111]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-[#111111] sm:text-3xl">
                {c.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue & Signups Chart (ported from matri-2.0 uk-control.index) */}
      {data.revenueChart && data.revenueChart.length > 0 && (
        <div className="rounded-2xl border border-[#FFF8DB] bg-white p-5 shadow-xs">
          <h2 className="font-heading text-lg font-bold text-[#111111]">
            Revenue & Signups Trend
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenueChart}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#111111" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#111111" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#FFF8DB" />
                <XAxis dataKey="month" stroke="#111111" fontSize={12} />
                <YAxis stroke="#111111" fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#111111"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Leads */}
      <div className="rounded-2xl border border-[#FFF8DB] bg-white p-5 shadow-xs">
        <h2 className="font-heading text-lg font-bold text-[#111111]">Recent Leads</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#FFF8DB] text-[#111111]">
                <th className="pb-2 font-ui font-semibold">Name</th>
                <th className="pb-2 font-ui font-semibold">Contact</th>
                <th className="pb-2 font-ui font-semibold">Source</th>
                <th className="pb-2 font-ui font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFF8DB]">
              {data.recentLeads.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-[#111111]">
                    No recent leads
                  </td>
                </tr>
              ) : (
                data.recentLeads.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 font-medium text-[#111111]">{l.name}</td>
                    <td className="py-2.5 text-[#111111]">{l.phone || l.email || "—"}</td>
                    <td className="py-2.5 text-[#111111]">{l.source || "—"}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-[#ffffff] px-2.5 py-0.5 font-ui text-[11px] font-semibold text-[#111111]">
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
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("all");
  const [premiumFilter, setPremiumFilter] = useState<"all" | "yes">("all");
  const [selected, setSelected] = useState<number[]>([]);
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users", token, search, gender, premiumFilter, page],
    queryFn: () =>
      apiRequest<{
        data: AdminUser[];
        total?: number;
        last_page?: number;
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
          premium: premiumFilter === "yes" ? "yes" : undefined,
          page,
          per_page: 15,
        },
      }),
  });

  const users = data?.data ?? [];
  const counts = data?.counts ?? {};

  const runBulk = async (endpoint: string) => {
    if (selected.length === 0) return;
    await apiRequest(endpoint, {
      method: "POST",
      token,
      body: { ids: selected, user_ids: selected },
    });
    setSelected([]);
    qc.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const deleteUser = async (id: number) => {
    await apiRequest(`/admin/users/${id}`, { method: "DELETE", token });
    qc.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const [userFormOpen, setUserFormOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [uProfileFor, setUProfileFor] = useState("Self");
  const [uName, setUName] = useState("");
  const [uDob, setUDob] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPhone, setUPhone] = useState("");
  const [uGender, setUGender] = useState<"female" | "male" | "other">("female");
  const [uReligion, setUReligion] = useState("Hindu");
  const [uCommunity, setUCommunity] = useState("");
  const [uMotherTongue, setUMotherTongue] = useState("Tamil");
  const [uState, setUState] = useState("Tamil Nadu");
  const [uCity, setUCity] = useState("");
  const [uRole, setURole] = useState("member");
  const [uPassword, setUPassword] = useState("");
  const [uConfirmPassword, setUConfirmPassword] = useState("");
  const [showUPass, setShowUPass] = useState(false);
  const [showUConfirmPass, setShowUConfirmPass] = useState(false);
  const [uError, setUError] = useState<string | null>(null);
  const [uSaving, setUSaving] = useState(false);

  const { data: refReligions = [] } = useQuery({
    queryKey: ["admin-user-religions"],
    queryFn: () => apiGet<{ id?: number; name: string }[]>("/reference/religions"),
  });
  const selectedReligionId = refReligions.find((r) => r.name === uReligion)?.id;
  const { data: refCastes = [] } = useQuery({
    queryKey: ["admin-user-castes", selectedReligionId],
    queryFn: () =>
      apiGet<{ name: string }[]>(
        "/reference/castes",
        selectedReligionId ? { religion_id: selectedReligionId } : undefined,
      ),
  });
  const { data: refStates = [] } = useQuery({
    queryKey: ["admin-user-states"],
    queryFn: () => apiGet<{ id?: number; name: string }[]>("/reference/states"),
  });
  const selectedStateId = refStates.find((s) => s.name === uState)?.id;
  const { data: refCities = [] } = useQuery({
    queryKey: ["admin-user-cities", selectedStateId],
    queryFn: () =>
      apiGet<{ name: string }[]>(
        "/reference/cities",
        selectedStateId ? { state_id: selectedStateId } : undefined,
      ),
  });

  const openCreateUser = () => {
    setEditingUserId(null);
    setUProfileFor("Self");
    setUName("");
    setUDob("");
    setUEmail("");
    setUPhone("");
    setUGender("female");
    setUReligion("Hindu");
    setUCommunity("");
    setUMotherTongue("Tamil");
    setUState("Tamil Nadu");
    setUCity("");
    setURole("member");
    setUPassword("");
    setUConfirmPassword("");
    setShowUPass(false);
    setShowUConfirmPass(false);
    setUError(null);
    setUserFormOpen(true);
  };

  const openEditUser = (u: any) => {
    setEditingUserId(u.id);
    setUProfileFor(u.profile?.profile_for || "Self");
    setUName(u.name || "");
    setUDob(u.dob ? String(u.dob).slice(0, 10) : "");
    setUEmail(u.email || "");
    setUPhone(u.phone || "");
    setUGender((u.gender as "female" | "male" | "other") || "female");
    setUReligion(u.profile?.religion || "Hindu");
    setUCommunity(u.profile?.community || "");
    setUMotherTongue(u.profile?.motherTongue || u.profile?.mother_tongue || "Tamil");
    setUState(u.profile?.state || "Tamil Nadu");
    setUCity(u.profile?.city || "");
    setURole(u.role || "member");
    setUPassword("");
    setUConfirmPassword("");
    setShowUPass(false);
    setShowUConfirmPass(false);
    setUError(null);
    setUserFormOpen(true);
  };

  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUError(null);
    if (!editingUserId && uPassword.length < 8) {
      setUError("Password must be at least 8 characters.");
      return;
    }
    if (uPassword && uPassword.length < 8) {
      setUError("Password must be at least 8 characters.");
      return;
    }
    if (uPassword !== uConfirmPassword) {
      setUError("Password and Confirm Password do not match.");
      return;
    }
    setUSaving(true);
    try {
      const commonBody: Record<string, any> = {
        profile_for: uProfileFor,
        name: uName,
        dob: uDob || null,
        email: uEmail,
        phone: uPhone,
        gender: uGender,
        religion: uReligion,
        community: uCommunity || "General",
        mother_tongue: uMotherTongue,
        state: uState,
        city: uCity || "Chennai",
        role: uRole,
      };
      if (editingUserId) {
        if (uPassword) commonBody.password = uPassword;
        await apiRequest(`/admin/users/${editingUserId}`, {
          method: "PUT",
          token,
          body: commonBody,
        });
      } else {
        await apiRequest("/admin/users", {
          method: "POST",
          token,
          body: { ...commonBody, password: uPassword },
        });
      }
      setUserFormOpen(false);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (err: any) {
      setUError(err?.message || "Failed to save user.");
    } finally {
      setUSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Member Stat Cards: All, Male, Female, Premium (with Male/Female breakdown) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            setGender("all");
            setPremiumFilter("all");
            setPage(1);
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            gender === "all" && premiumFilter === "all"
              ? "border-[#111111] bg-[#ffffff] shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-[#FFC107]"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            All Users
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#111111]">
            {counts.all ?? data?.total ?? users.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setGender("male");
            setPremiumFilter("all");
            setPage(1);
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            gender === "male" && premiumFilter === "all"
              ? "border-[#111111] bg-[#ffffff] shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-[#FFC107]"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            Male Users
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#111111]">
            {counts.male ?? 0}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setGender("female");
            setPremiumFilter("all");
            setPage(1);
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            gender === "female" && premiumFilter === "all"
              ? "border-[#111111] bg-[#ffffff] shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-[#FFC107]"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            Female Users
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#111111]">
            {counts.female ?? 0}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setGender("all");
            setPremiumFilter((p) => (p === "yes" ? "all" : "yes"));
            setPage(1);
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            premiumFilter === "yes"
              ? "border-[#FFC107] bg-[#FFC107]/15 shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-[#FFC107]"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            Premium Users
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#111111]">
            {counts.premium ?? 0}
          </p>
          <p className="mt-0.5 font-ui text-[10px] font-semibold text-[#111111]">
            Male: {counts.premium_male ?? 0} · Female: {counts.premium_female ?? 0}
          </p>
        </button>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-[#FFF8DB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E5E5E5] bg-[#ffffff]/60 px-3 py-2">
          <Search className="h-4 w-4 text-[#111111]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone, or ID…"
            className="w-full bg-transparent text-xs text-[#111111] focus:outline-none sm:text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreateUser}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-3.5 py-2 font-ui text-xs font-semibold text-white hover:bg-[#111111]"
          >
            <Plus className="h-3.5 w-3.5" /> New User
          </button>
          <select
            value={gender}
            onChange={(e) => {
              setGender(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 font-ui text-xs font-medium"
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
                className="inline-flex items-center gap-1 rounded-xl bg-[#111111] px-3 py-2 font-ui text-xs font-semibold text-white"
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                Verify ({selected.length})
              </button>
              <button
                type="button"
                onClick={() => runBulk("/admin/users/bulk-premium")}
                className="inline-flex items-center gap-1 rounded-xl bg-[#FFC107] px-3 py-2 font-ui text-xs font-semibold text-[#111111]"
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

      {!isLoading && !error && (
        <div className="overflow-x-auto rounded-2xl border border-[#FFF8DB] bg-white shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#FFF8DB] bg-[#ffffff]/70 text-[#111111]">
                <th className="p-3">
                  <input
                    type="checkbox"
                    checked={users.length > 0 && selected.length === users.length}
                    onChange={(e) =>
                      setSelected(e.target.checked ? users.map((u) => u.id) : [])
                    }
                    className="accent-[#111111]"
                  />
                </th>
                <th className="p-3 font-ui font-semibold">Member</th>
                <th className="p-3 font-ui font-semibold">Contact</th>
                <th className="p-3 font-ui font-semibold">Location</th>
                <th className="p-3 font-ui font-semibold">Status</th>
                <th className="p-3 text-right font-ui font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFF8DB]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#ffffff]/40">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(u.id)}
                      onChange={(e) =>
                        setSelected((prev) =>
                          e.target.checked ? [...prev, u.id] : prev.filter((id) => id !== u.id)
                        )
                      }
                      className="accent-[#111111]"
                    />
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-[#111111]">{u.name}</p>
                    <p className="text-[11px] text-[#111111]">
                      {u.profile?.display_id || `#${u.id}`} · {u.gender || "—"}
                    </p>
                  </td>
                  <td className="p-3 text-[#111111]">
                    <p>{u.email}</p>
                    <p className="text-[11px]">{u.phone || "—"}</p>
                  </td>
                  <td className="p-3 text-[#111111]">{u.profile?.city || "—"}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {u.profile?.verified && (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                          Verified
                        </span>
                      )}
                      {u.profile?.premium && (
                        <span className="rounded-full bg-[#FFC107]/25 px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                          Premium
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditUser(u)}
                        className="rounded-lg p-1.5 text-[#111111] hover:bg-[#ffffff]"
                        title="Edit user"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteUser(u.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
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

      {userFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={saveUser}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-[#FFF8DB] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#111111]">
                {editingUserId ? "Edit User (Registration Details)" : "Create New User"}
              </h3>
              <button
                type="button"
                onClick={() => setUserFormOpen(false)}
                className="rounded-lg p-1 text-[#111111] hover:bg-[#ffffff]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Profile For</label>
                <select
                  value={uProfileFor}
                  onChange={(e) => setUProfileFor(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  {["Self", "Son", "Daughter", "Brother", "Sister", "Relative", "Friend"].map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Full Name</label>
                <input
                  type="text"
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Gender</label>
                <select
                  value={uGender}
                  onChange={(e) => setUGender(e.target.value as "female" | "male" | "other")}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Date of Birth</label>
                <input
                  type="date"
                  value={uDob}
                  onChange={(e) => setUDob(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Mobile Number</label>
                <input
                  type="tel"
                  required={!editingUserId}
                  value={uPhone}
                  onChange={(e) => setUPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Email</label>
                <input
                  type="email"
                  required
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Religion</label>
                <select
                  value={uReligion}
                  onChange={(e) => {
                    setUReligion(e.target.value);
                    setUCommunity("");
                  }}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  {refReligions.length > 0 ? (
                    refReligions.map((r) => (
                      <option key={r.name} value={r.name}>{r.name}</option>
                    ))
                  ) : (
                    <>
                      <option value="Hindu">Hindu</option>
                      <option value="Christian">Christian</option>
                      <option value="Muslim">Muslim</option>
                      <option value="Other">Other</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Caste / Community</label>
                <select
                  value={uCommunity}
                  onChange={(e) => setUCommunity(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  <option value="">Select Caste / Community</option>
                  {refCastes.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Mother Tongue</label>
                <select
                  value={uMotherTongue}
                  onChange={(e) => setUMotherTongue(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  {["Tamil", "Telugu", "Malayalam", "Kannada", "Hindi", "English", "Urdu", "Marathi"].map((mt) => (
                    <option key={mt} value={mt}>{mt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">State</label>
                <select
                  value={uState}
                  onChange={(e) => {
                    setUState(e.target.value);
                    setUCity("");
                  }}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  {refStates.length > 0 ? (
                    refStates.map((s) => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))
                  ) : (
                    <option value="Tamil Nadu">Tamil Nadu</option>
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">City</label>
                <select
                  value={uCity}
                  onChange={(e) => setUCity(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  <option value="">Select City</option>
                  {refCities.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Role</label>
                <select
                  value={uRole}
                  onChange={(e) => setURole(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                >
                  <option value="member">Member</option>
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">
                  {editingUserId ? "New Password (optional)" : "Password"}
                </label>
                <div className="relative">
                  <input
                    type={showUPass ? "text" : "password"}
                    required={!editingUserId}
                    value={uPassword}
                    onChange={(e) => setUPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full rounded-xl border border-[#E5E5E5] py-2 pl-3 pr-9 text-xs focus:border-[#111111] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowUPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#111111] hover:text-[#111111]"
                    aria-label={showUPass ? "Hide password" : "Show password"}
                  >
                    {showUPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#111111]">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showUConfirmPass ? "text" : "password"}
                    required={!editingUserId || uPassword.length > 0}
                    value={uConfirmPassword}
                    onChange={(e) => setUConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-[#E5E5E5] py-2 pl-3 pr-9 text-xs focus:border-[#111111] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowUConfirmPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#111111] hover:text-[#111111]"
                    aria-label={showUConfirmPass ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showUConfirmPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {uError && <p className="text-xs font-medium text-red-600">{uError}</p>}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUserFormOpen(false)}
                className="rounded-xl border border-[#E5E5E5] px-4 py-2 font-ui text-xs font-semibold text-[#111111] hover:bg-[#ffffff]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uSaving}
                className="rounded-xl bg-[#111111] px-4 py-2 font-ui text-xs font-semibold text-white hover:bg-[#111111] disabled:opacity-60"
              >
                {uSaving ? "Saving…" : editingUserId ? "Update User" : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

type AdminPlan = {
  id: number;
  name: string;
  price: number;
  period?: string;
  popular?: boolean;
  credits?: number;
  contact_quota?: number;
  message_quota?: number;
  features?: string[];
  is_active?: boolean;
};

function PlansTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [editingPlan, setEditingPlan] = useState<Partial<AdminPlan> | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("0");
  const [period, setPeriod] = useState("3 Months");
  const [credits, setCredits] = useState("0");
  const [contactQuota, setContactQuota] = useState("0");
  const [messageQuota, setMessageQuota] = useState("0");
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
    setPeriod("3 Months");
    setCredits("30");
    setContactQuota("30");
    setMessageQuota("100");
    setPopular(false);
    setIsActive(true);
    setFeaturesText("Unlimited Profile Views\n30 Verified Contact Numbers\nDirect Chat");
    setErr(null);
  };

  const openEdit = (p: AdminPlan) => {
    setEditingPlan(p);
    setName(p.name);
    setPrice(String(p.price ?? 0));
    setPeriod(p.period || "3 Months");
    setCredits(String(p.credits ?? 0));
    setContactQuota(String(p.contact_quota ?? 0));
    setMessageQuota(String(p.message_quota ?? 0));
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

    const payload = {
      name,
      price: Number(price) || 0,
      period: period || "3 Months",
      popular,
      credits: Number(credits) || 0,
      contact_quota: Number(contactQuota) || 0,
      message_quota: Number(messageQuota) || 0,
      features: features.length > 0 ? features : [`${credits || 0} Credits`],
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
        <p className="font-body text-xs text-[#111111] sm:text-sm">
          Create, edit, set credits, and mark a package as <strong>Best Value</strong>
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2 font-ui text-xs font-semibold text-white shadow-sm hover:bg-[#111111]"
        >
          <Plus className="h-4 w-4" />
          New Package
        </button>
      </div>

      {/* Create / Edit Package Form */}
      {editingPlan && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#FFC107] bg-white p-5 shadow-md sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-[#111111]">
              {editingPlan.id ? `Edit Package: ${editingPlan.name}` : "Create New Package"}
            </h3>
            <button
              type="button"
              onClick={() => setEditingPlan(null)}
              className="rounded-lg p-1 text-[#111111] hover:bg-[#ffffff]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {err && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">{err}</p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-ui text-xs font-semibold text-[#111111]">
                Package Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Gold"
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#111111]">
                Price (₹)
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#111111]">
                Period
              </label>
              <input
                type="text"
                required
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="e.g. 3 Months"
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#111111]">
                Credits
              </label>
              <input
                type="number"
                min={0}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#111111]">
                Contact Quota
              </label>
              <input
                type="number"
                min={0}
                value={contactQuota}
                onChange={(e) => setContactQuota(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs font-semibold text-[#111111]">
                Message Quota
              </label>
              <input
                type="number"
                min={0}
                value={messageQuota}
                onChange={(e) => setMessageQuota(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#111111]">
              Features (one per line)
            </label>
            <textarea
              rows={3}
              required
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111111]">
              <input
                type="checkbox"
                checked={popular}
                onChange={(e) => setPopular(e.target.checked)}
                className="h-4 w-4 accent-[#111111]"
              />
              Mark as Best Value
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111111]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#111111]"
              />
              Active
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#111111] px-6 py-2 font-ui text-xs font-semibold text-white hover:bg-[#111111]"
            >
              {saving ? "Saving…" : editingPlan.id ? "Update Package" : "Create Package"}
            </button>
            <button
              type="button"
              onClick={() => setEditingPlan(null)}
              className="rounded-full border border-[#E5E5E5] px-5 py-2 font-ui text-xs font-semibold text-[#111111]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Package Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`relative flex flex-col justify-between rounded-2xl bg-white p-5 shadow-xs ${
              p.popular ? "border-2 border-[#FFC107]" : "border border-[#FFF8DB]"
            }`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-5 rounded-full bg-[#FFC107] px-3 py-0.5 font-ui text-[10px] font-bold uppercase tracking-wider text-[#111111] shadow-xs">
                Best Value
              </span>
            )}
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-lg font-bold text-[#111111]">{p.name}</h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="rounded-lg p-1.5 text-[#111111] hover:bg-[#ffffff]"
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
                <p className="font-heading text-2xl font-bold text-[#111111]">
                  ₹{Number(p.price).toLocaleString("en-IN")}
                </p>
                <span className="text-xs text-[#111111]">/ {p.period || "3 Months"}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-[#111111]">
                <span className="rounded-full bg-[#ffffff] px-2.5 py-0.5">
                  Credits: {p.credits ?? 0}
                </span>
                <span className="rounded-full bg-[#ffffff] px-2.5 py-0.5">
                  Contacts: {p.contact_quota ?? 0}
                </span>
                <span className="rounded-full bg-[#ffffff] px-2.5 py-0.5">
                  Msgs: {p.message_quota ?? 0}
                </span>
              </div>
              {Array.isArray(p.features) && p.features.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-[#111111]">
                  {p.features.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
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
  const [noteInputs, setNoteInputs] = useState<Record<number, { tag: string; followUp: string; userId: string }>>({});

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-leads", token],
    queryFn: () => apiRequest<any>("/admin/leads", { token }),
  });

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
      body: { name: lName, phone: lPhone, email: lEmail || null, source: lSource, status: lStatus },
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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#FFF8DB] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, ID…"
            className="rounded-xl border border-[#E5E5E5] px-3 py-1.5 text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs"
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
            className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs"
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
            className="w-28 rounded-xl border border-[#E5E5E5] px-2.5 py-1.5 text-xs"
          />
          <input
            type="date"
            value={followUpFilter}
            onChange={(e) => setFollowUpFilter(e.target.value)}
            className="rounded-xl border border-[#E5E5E5] px-2.5 py-1.5 text-xs"
            title="Filter by follow-up date"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1 rounded-xl bg-[#111111] px-3.5 py-2 font-ui text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add Lead
        </button>
      </div>

      {showAdd && (
        <form onSubmit={createLead} className="grid gap-2.5 rounded-2xl border border-[#FFF8DB] bg-white p-4 sm:grid-cols-3">
          <input required type="text" value={lName} onChange={(e) => setLName(e.target.value)} placeholder="Name" className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs" />
          <input required type="tel" value={lPhone} onChange={(e) => setLPhone(e.target.value)} placeholder="Mobile Number" className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs" />
          <input type="email" value={lEmail} onChange={(e) => setLEmail(e.target.value)} placeholder="Email (optional)" className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs" />
          <select value={lSource} onChange={(e) => setLSource(e.target.value)} className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs">
            <option value="Admin">Added By: Admin</option>
            <option value="Self">Added By: Self</option>
            <option value="Website">Source: Website</option>
          </select>
          <select value={lStatus} onChange={(e) => setLStatus(e.target.value)} className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs">
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Converted">Converted</option>
            <option value="Rejected">Rejected</option>
          </select>
          <div className="flex gap-2">
            <input type="text" value={lTag} onChange={(e) => setLTag(e.target.value)} placeholder="Tag (e.g. Hot)" className="flex-1 rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs" />
            <input type="date" value={lFollowUp} onChange={(e) => setLFollowUp(e.target.value)} className="rounded-xl border border-[#E5E5E5] px-2 py-2 text-xs" title="Follow-up date" />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button type="submit" className="rounded-xl bg-[#111111] px-5 py-2 font-ui text-xs font-semibold text-white">
              Save Lead
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#FFF8DB] bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#FFF8DB] bg-[#ffffff]/70 text-[#111111]">
              <th className="p-3 font-ui font-semibold">Lead & Source</th>
              <th className="p-3 font-ui font-semibold">Contact</th>
              <th className="p-3 font-ui font-semibold">Tags & Follow-up</th>
              <th className="p-3 font-ui font-semibold">Status & Converted ID</th>
              <th className="p-3 font-ui font-semibold">Quick Tag / Follow-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFF8DB]">
            {filteredLeads.map((l: any) => {
              const meta = parseLeadMeta(l.notes);
              const inp = noteInputs[l.id] || { tag: "", followUp: "", userId: "" };
              return (
                <tr key={l.id}>
                  <td className="p-3">
                    <p className="font-semibold text-[#111111]">{l.name}</p>
                    <span className="mt-0.5 inline-block rounded-full bg-[#ffffff] px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                      {l.source || "Admin"}
                    </span>
                  </td>
                  <td className="p-3 text-[#111111]">
                    <p>{l.phone || "—"}</p>
                    <p className="text-[11px]">{l.email || "—"}</p>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {meta.tags.map((t) => (
                        <span key={t} className="rounded-full bg-[#FFC107]/25 px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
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
                      className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-[11px] font-semibold text-[#111111]"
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
                        className="w-20 rounded-lg border border-[#E5E5E5] px-2 py-1 text-[11px]"
                      />
                      <input
                        type="date"
                        value={inp.followUp}
                        onChange={(e) =>
                          setNoteInputs((p) => ({ ...p, [l.id]: { ...inp, followUp: e.target.value } }))
                        }
                        className="rounded-lg border border-[#E5E5E5] px-1.5 py-1 text-[11px]"
                      />
                      <input
                        type="text"
                        placeholder="User ID"
                        value={inp.userId}
                        onChange={(e) =>
                          setNoteInputs((p) => ({ ...p, [l.id]: { ...inp, userId: e.target.value } }))
                        }
                        className="w-20 rounded-lg border border-[#E5E5E5] px-2 py-1 text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => saveLeadMeta(l.id)}
                        className="rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-white"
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
    <div className="overflow-x-auto rounded-2xl border border-[#FFF8DB] bg-white shadow-xs">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-[#FFF8DB] bg-[#ffffff]/70 text-[#111111]">
            <th className="p-3 font-ui font-semibold">ID</th>
            <th className="p-3 font-ui font-semibold">Member</th>
            <th className="p-3 font-ui font-semibold">Amount</th>
            <th className="p-3 font-ui font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#FFF8DB]">
          {payments.map((p: any) => (
            <tr key={p.id}>
              <td className="p-3 text-[#111111]">#{p.id}</td>
              <td className="p-3 font-medium text-[#111111]">{p.user?.name || "Member"}</td>
              <td className="p-3 font-semibold text-[#111111]">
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

function extractTicketMeta(t: any) {
  const msg = String(t?.message || "");
  const pMatch = msg.match(/\[Priority:\s*([^\]]+)\]/i);
  const idMatch = msg.match(/\[Profile ID:\s*([^\]]+)\]/i);
  const priority = (t?.priority || pMatch?.[1] || "Medium").trim();
  const profileId = idMatch?.[1]?.trim() || "";
  return { priority, profileId };
}

function TicketsTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [replyOpenId, setReplyOpenId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState<"open" | "in_progress" | "closed">("closed");
  const [savingId, setSavingId] = useState<number | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-tickets", token],
    queryFn: () => apiRequest<any>("/admin/support-tickets", { token }),
  });

  if (isLoading) return <LoadingCards count={3} />;
  if (error) return <ErrorBox message={(error as Error).message} />;

  const tickets: any[] = Array.isArray(data) ? data : (data?.data ?? []);
  const solvedCount = tickets.filter((t) => String(t.status).toLowerCase() === "closed").length;
  const unsolvedCount = tickets.length - solvedCount;
  const highPriorityCount = tickets.filter((t) => {
    const p = extractTicketMeta(t).priority.toLowerCase();
    return p === "high" || p === "urgent";
  }).length;

  const filteredTickets = tickets.filter((t) => {
    const meta = extractTicketMeta(t);
    const st = String(t.status || "open").toLowerCase();
    if (statusFilter === "solved" && st !== "closed") return false;
    if (statusFilter === "unsolved" && st === "closed") return false;
    if (["open", "in_progress", "closed"].includes(statusFilter) && st !== statusFilter) return false;
    if (priorityFilter !== "all" && meta.priority.toLowerCase() !== priorityFilter.toLowerCase()) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        ![t.subject, t.message, t.category, t.user?.name, `#${t.id}`, meta.profileId]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      ) {
        return false;
      }
    }
    return true;
  });

  const submitReply = async (ticketId: number) => {
    if (!replyText.trim()) return;
    setSavingId(ticketId);
    try {
      await apiRequest(`/admin/support-tickets/${ticketId}`, {
        method: "PUT",
        token,
        body: { admin_reply: replyText, status: replyStatus },
      });
      setReplyOpenId(null);
      setReplyText("");
      qc.invalidateQueries({ queryKey: ["admin-tickets"] });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Stat Cards: Total, Solved, Unsolved, High/Urgent Priority */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            setStatusFilter("all");
            setPriorityFilter("all");
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            statusFilter === "all" && priorityFilter === "all"
              ? "border-[#111111] bg-[#ffffff] shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-[#FFC107]"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            Total Tickets
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#111111]">{tickets.length}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("solved")}
          className={`rounded-2xl border p-4 text-left transition-all ${
            statusFilter === "solved"
              ? "border-emerald-600 bg-emerald-50 shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-emerald-400"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            Solved (Closed)
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-emerald-700">{solvedCount}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("unsolved")}
          className={`rounded-2xl border p-4 text-left transition-all ${
            statusFilter === "unsolved"
              ? "border-[#FFC107] bg-[#FFC107]/15 shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-[#FFC107]"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            Unsolved (Open)
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#111111]">{unsolvedCount}</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("all");
            setPriorityFilter((p) => (p === "High" ? "all" : "High"));
          }}
          className={`rounded-2xl border p-4 text-left transition-all ${
            priorityFilter === "High" || priorityFilter === "Urgent"
              ? "border-red-500 bg-red-50 shadow-sm"
              : "border-[#FFF8DB] bg-white hover:border-red-300"
          }`}
        >
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
            High / Urgent
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-red-700">{highPriorityCount}</p>
        </button>
      </div>

      {/* Filter Bar with Status & Priority Dropdowns */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#FFF8DB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E5E5E5] bg-[#ffffff]/60 px-3 py-2">
          <Search className="h-4 w-4 text-[#111111]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject, ticket #, user, or Profile ID…"
            className="w-full bg-transparent text-xs text-[#111111] focus:outline-none sm:text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 font-ui text-xs font-medium text-[#111111]"
          >
            <option value="all">All Status ({tickets.length})</option>
            <option value="unsolved">Unsolved ({unsolvedCount})</option>
            <option value="solved">Solved ({solvedCount})</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 font-ui text-xs font-medium text-[#111111]"
          >
            <option value="all">All Priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {filteredTickets.length === 0 ? (
        <div className="rounded-2xl border border-[#FFF8DB] bg-white p-8 text-center text-sm text-[#111111]">
          No support tickets match the selected filters.
        </div>
      ) : (
        filteredTickets.map((t: any) => {
          const meta = extractTicketMeta(t);
          const pLower = meta.priority.toLowerCase();
          const isSolved = String(t.status).toLowerCase() === "closed";
          const isReplying = replyOpenId === t.id;
          return (
            <div
              key={t.id}
              className="space-y-3 rounded-2xl border border-[#FFF8DB] bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-base font-bold text-[#111111]">
                      {t.subject}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-ui text-[10px] font-bold uppercase ${
                        pLower === "urgent" || pLower === "high"
                          ? "bg-red-100 text-red-700"
                          : pLower === "low"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-[#FFC107]/25 text-[#111111]"
                      }`}
                    >
                      {meta.priority}
                    </span>
                    {meta.profileId && (
                      <span className="rounded-full bg-[#ffffff] px-2.5 py-0.5 font-ui text-[10px] font-semibold text-[#111111]">
                        {meta.profileId}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-body text-xs text-[#111111]">
                    Ticket #{t.id} · {t.category || "General"}
                    {t.user?.name ? ` · ${t.user.name}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 font-ui text-xs font-semibold capitalize ${
                      isSolved
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-[#ffffff] text-[#111111]"
                    }`}
                  >
                    {isSolved ? "Solved" : t.status || "open"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReplyOpenId(isReplying ? null : t.id);
                      setReplyText(t.admin_reply || "");
                      setReplyStatus((t.status as any) || "closed");
                    }}
                    className="rounded-full border border-[#E5E5E5] px-3 py-1 font-ui text-xs font-semibold text-[#111111] hover:bg-[#ffffff]"
                  >
                    {isReplying ? "Close" : "Reply / Solve"}
                  </button>
                </div>
              </div>

              {t.message && (
                <p className="whitespace-pre-line rounded-xl bg-[#ffffff]/70 p-3 text-xs text-[#111111]">
                  {t.message}
                </p>
              )}

              {t.admin_reply && !isReplying && (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                  <strong>Reply:</strong> {t.admin_reply}
                </p>
              )}

              {isReplying && (
                <div className="space-y-2 rounded-xl border border-[#E5E5E5] bg-[#ffffff]/50 p-3">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write support reply…"
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={replyStatus}
                      onChange={(e) => setReplyStatus(e.target.value as any)}
                      className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-semibold"
                    >
                      <option value="open">Status: Open (Unsolved)</option>
                      <option value="in_progress">Status: In Progress</option>
                      <option value="closed">Status: Closed (Solved)</option>
                    </select>
                    <button
                      type="button"
                      disabled={savingId === t.id}
                      onClick={() => submitReply(t.id)}
                      className="rounded-xl bg-[#111111] px-4 py-1.5 font-ui text-xs font-semibold text-white hover:bg-[#111111] disabled:opacity-60"
                    >
                      {savingId === t.id ? "Saving…" : "Save Reply"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

function LoadingCards({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#FFF8DB]" />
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
