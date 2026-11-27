import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  CalendarCheck,
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  StickyNote,
  Trash2,
  UserPlus,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/staff")({
  component: StaffPortalPage,
});

type StaffTab = "dashboard" | "leads" | "attendance" | "notes";

function getStaffToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token") || localStorage.getItem("auth_token");
}

function StaffPortalPage() {
  const qc = useQueryClient();
  const [token, setToken] = useState<string | null>(getStaffToken);
  const [tab, setTab] = useState<StaffTab>("dashboard");
  const [noteText, setNoteText] = useState("");
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");

  const { data: dash } = useQuery({
    queryKey: ["staff-dashboard", token],
    queryFn: () => apiRequest<any>("/staff/dashboard", { token }),
    enabled: Boolean(token),
  });

  const { data: leadsData } = useQuery({
    queryKey: ["staff-leads", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/staff/leads", { token }),
    enabled: Boolean(token) && tab === "leads",
  });

  const { data: attendanceData } = useQuery({
    queryKey: ["staff-attendance", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/staff/attendance", { token }),
    enabled: Boolean(token) && tab === "attendance",
  });

  const { data: notesData } = useQuery({
    queryKey: ["staff-notes", token],
    queryFn: () => apiRequest<{ data?: any[] }>("/staff/notes", { token }),
    enabled: Boolean(token) && tab === "notes",
  });

  if (!token) {
    return (
      <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
        <Navbar />
        <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
          <h1 className="font-heading text-2xl font-bold">Staff Portal</h1>
          <p className="mt-1 text-sm text-[#6E564C]">
            Sign in with a staff account (e.g. staff0@matrimony.in) to access leads, attendance, and notes.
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

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />

      <div className="bg-[linear-gradient(90deg,#4A000E_0%,#740018_100%)] pb-6 pt-24 text-[#F5EBDD]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <div>
            <h1 className="font-heading text-2xl font-bold text-[#F6DFC4] sm:text-3xl">
              Staff Workspace
            </h1>
            <p className="text-xs text-[#F5EBDD]/75">
              Attendance, assigned leads, notes, and monthly reports
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("admin_token");
              localStorage.removeItem("auth_token");
              setToken(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F89F4D]/60 px-4 py-2 font-ui text-xs font-semibold text-[#F89F4D]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>

        <div className="mx-auto mt-5 flex max-w-[1200px] gap-2 overflow-x-auto px-4 sm:px-6">
          {[
            { key: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
            { key: "leads" as const, label: "My Leads", icon: UserPlus },
            { key: "attendance" as const, label: "Attendance", icon: CalendarCheck },
            { key: "notes" as const, label: "Notes", icon: StickyNote },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-ui text-xs font-semibold ${
                  tab === t.key ? "bg-[#F89F4D] text-[#2D090F]" : "bg-white/10 text-[#F5EBDD]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto max-w-[1200px] p-4 sm:p-6">
        {tab === "dashboard" && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E5D7C6] bg-white p-4">
              <p className="text-xs text-[#6E564C]">Total Leads</p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#740018]">
                {dash?.totalLeads ?? dash?.stats?.leads ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5D7C6] bg-white p-4">
              <p className="text-xs text-[#6E564C]">Converted</p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#740018]">
                {dash?.convertedLeads ?? dash?.stats?.converted ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5D7C6] bg-white p-4">
              <p className="text-xs text-[#6E564C]">Check-In</p>
              <button
                type="button"
                onClick={() => apiRequest("/staff/attendance/check-in", { method: "POST", token })}
                className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#740018] px-3 py-1 text-xs font-semibold text-white"
              >
                <Clock className="h-3.5 w-3.5" />
                Check In
              </button>
            </div>
            <div className="rounded-2xl border border-[#E5D7C6] bg-white p-4">
              <p className="text-xs text-[#6E564C]">Check-Out</p>
              <button
                type="button"
                onClick={() => apiRequest("/staff/attendance/check-out", { method: "POST", token })}
                className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#740018] px-3 py-1 text-xs font-semibold text-[#740018]"
              >
                <FileText className="h-3.5 w-3.5" />
                Check Out
              </button>
            </div>
          </div>
        )}

        {tab === "leads" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest("/staff/leads", {
                  method: "POST",
                  token,
                  body: { name: leadName, phone: leadPhone },
                });
                setLeadName("");
                setLeadPhone("");
                qc.invalidateQueries({ queryKey: ["staff-leads"] });
              }}
              className="flex flex-wrap gap-2 rounded-2xl border border-[#E5D7C6] bg-white p-4"
            >
              <input
                type="text"
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Lead Name"
                className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                placeholder="Phone"
                className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#740018] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Lead
              </button>
            </form>

            <div className="space-y-2">
              {(Array.isArray(leadsData) ? leadsData : (leadsData?.data ?? [])).map((l: any) => (
                <div key={l.id} className="flex justify-between rounded-xl border border-[#E5D7C6] bg-white p-3.5 text-sm">
                  <span className="font-semibold">{l.name} · {l.phone}</span>
                  <span className="text-xs font-semibold text-[#740018]">{l.status || "new"}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "attendance" && (
          <div className="space-y-2">
            {(Array.isArray(attendanceData) ? attendanceData : (attendanceData?.data ?? [])).map((a: any) => (
              <div key={a.id} className="flex justify-between rounded-xl border border-[#E5D7C6] bg-white p-3.5 text-xs">
                <span>{a.date || a.created_at}</span>
                <span>In: {a.check_in || "—"} · Out: {a.check_out || "—"}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "notes" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest("/staff/notes", {
                  method: "POST",
                  token,
                  body: { title: "Staff Note", content: noteText },
                });
                setNoteText("");
                qc.invalidateQueries({ queryKey: ["staff-notes"] });
              }}
              className="flex gap-2 rounded-2xl border border-[#E5D7C6] bg-white p-4"
            >
              <input
                type="text"
                required
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write a note…"
                className="flex-1 rounded-xl border border-[#DECBB8] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#740018] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Note
              </button>
            </form>

            <div className="space-y-2">
              {(Array.isArray(notesData) ? notesData : (notesData?.data ?? [])).map((n: any) => (
                <div key={n.id} className="flex items-center justify-between rounded-xl border border-[#E5D7C6] bg-white p-3.5 text-xs">
                  <span>{n.content || n.title}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/staff/notes/${n.id}`, { method: "DELETE", token });
                      qc.invalidateQueries({ queryKey: ["staff-notes"] });
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
