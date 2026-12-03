import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, Crown, Search, Sparkles, UserCheck } from "lucide-react";
import { apiRequest } from "@/lib/api";

type PlanOption = {
  id: number;
  name: string;
  price: number;
  period?: string;
  credits?: number;
  contact_quota?: number;
  message_quota?: number;
};

type PlanRequestRow = {
  id: number;
  display_id: string;
  name: string;
  phone: string;
  email: string;
  status: string;
  note?: string;
  requested_plan_name?: string | null;
  requested_plan_id?: number | null;
  user_id?: number | null;
  profile_id?: string | null;
  is_premium?: boolean;
  active_plan?: string | null;
  assigned_to?: number | null;
  assigned_staff_name?: string | null;
  follow_up_at?: string | null;
  remarks?: {
    id: number;
    note: string;
    author: string;
    follow_up_at?: string | null;
    status?: string;
    created_at?: string;
  }[];
  created_at?: string;
};

type LookupMember = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  display_id: string;
  premium: boolean;
  active_plan?: string | null;
};

export function PlanRequestsTab({
  token,
  isAdmin = false,
  highlightRequestId,
  defaultPlanId,
}: {
  token: string;
  isAdmin?: boolean;
  highlightRequestId?: number | null;
  defaultPlanId?: number | null;
}) {
  const qc = useQueryClient();
  const [selectedPlans, setSelectedPlans] = useState<Record<number, number>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Manual package assignment state
  const [memberSearchInput, setMemberSearchInput] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
  const [manualPlanId, setManualPlanId] = useState<number | "">("");
  const [assigning, setAssigning] = useState(false);

  // Requested users search + multi-select state
  const [reqSearchInput, setReqSearchInput] = useState("");
  const [reqSearch, setReqSearch] = useState("");
  const [selectedReqIds, setSelectedReqIds] = useState<number[]>([]);
  const [bulkReqPlanId, setBulkReqPlanId] = useState<number | "">("");
  const [bulkReqBusy, setBulkReqBusy] = useState(false);
  const [bulkStaffId, setBulkStaffId] = useState<number | "">("");
  const [bulkStaffDuration, setBulkStaffDuration] = useState<"today" | "24h" | "3d" | "7d">("24h");
  const [bulkStaffBusy, setBulkStaffBusy] = useState(false);

  // Assign Staff + Duration + Remark modal state
  const [assignModalReq, setAssignModalReq] = useState<PlanRequestRow | null>(null);
  const [assignStaffId, setAssignStaffId] = useState<number | "">("");
  const [assignDuration, setAssignDuration] = useState<"today" | "24h" | "3d" | "7d">("24h");
  const [assignRemark, setAssignRemark] = useState("");
  const [assignSaving, setAssignSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-plan-requests", token],
    queryFn: () =>
      apiRequest<{
        requests: PlanRequestRow[];
        plans: PlanOption[];
        staff?: { id: number; name: string }[];
      }>("/admin/plan-requests", {
        token,
      }),
  });

  const { data: members = [] } = useQuery({
    queryKey: ["admin-members-lookup", token, memberSearch],
    queryFn: () =>
      apiRequest<LookupMember[]>(
        `/admin/members-lookup?q=${encodeURIComponent(memberSearch)}`,
        { token },
      ),
  });

  const requests = data?.requests ?? [];
  const plans = data?.plans ?? [];
  const staffList = data?.staff ?? [];

  const filteredRequests = requests.filter((r) => {
    const q = reqSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.name || "").toLowerCase().includes(q) ||
      (r.email || "").toLowerCase().includes(q) ||
      (r.phone || "").toLowerCase().includes(q) ||
      (r.profile_id || "").toLowerCase().includes(q) ||
      (r.display_id || "").toLowerCase().includes(q)
    );
  });

  const handleActivateRequest = async (req: PlanRequestRow) => {
    const planId = selectedPlans[req.id] ?? req.requested_plan_id ?? plans[0]?.id;
    if (!planId) {
      setFeedback({ type: "err", text: "Please select a package first." });
      return;
    }
    setBusyId(req.id);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message?: string }>(`/admin/plan-requests/${req.id}/activate`, {
        method: "POST",
        token,
        body: { plan_id: planId },
      });
      setFeedback({ type: "ok", text: res?.message || "User upgraded to Premium!" });
      qc.invalidateQueries({ queryKey: ["admin-plan-requests"] });
      qc.invalidateQueries({ queryKey: ["admin-members-lookup"] });
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Failed to activate plan." });
    } finally {
      setBusyId(null);
    }
  };

  const handleManualAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMemberIds.length === 0 || !manualPlanId) {
      setFeedback({ type: "err", text: "Please select at least one member and a package." });
      return;
    }
    setAssigning(true);
    setFeedback(null);
    try {
      for (const uid of selectedMemberIds) {
        await apiRequest<{ message?: string }>("/admin/assign-plan", {
          method: "POST",
          token,
          body: { user_id: uid, plan_id: Number(manualPlanId) },
        });
      }
      setFeedback({
        type: "ok",
        text: `Package assigned & Premium enabled for ${selectedMemberIds.length} member(s)!`,
      });
      setSelectedMemberIds([]);
      qc.invalidateQueries({ queryKey: ["admin-plan-requests"] });
      qc.invalidateQueries({ queryKey: ["admin-members-lookup"] });
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Failed to assign package." });
    } finally {
      setAssigning(false);
    }
  };

  const handleBulkActivateRequests = async () => {
    const planId = Number(bulkReqPlanId || plans[0]?.id);
    if (selectedReqIds.length === 0 || !planId) {
      setFeedback({ type: "err", text: "Select at least one request and a package." });
      return;
    }
    setBulkReqBusy(true);
    setFeedback(null);
    try {
      for (const reqId of selectedReqIds) {
        await apiRequest(`/admin/plan-requests/${reqId}/activate`, {
          method: "POST",
          token,
          body: { plan_id: planId },
        });
      }
      setFeedback({
        type: "ok",
        text: `Premium updated for ${selectedReqIds.length} selected request(s)!`,
      });
      setSelectedReqIds([]);
      qc.invalidateQueries({ queryKey: ["admin-plan-requests"] });
      qc.invalidateQueries({ queryKey: ["admin-members-lookup"] });
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Bulk activation failed." });
    } finally {
      setBulkReqBusy(false);
    }
  };

  const handleBulkAssignStaff = async () => {
    const staffId = Number(bulkStaffId || staffList[0]?.id);
    if (selectedReqIds.length === 0 || !staffId) {
      setFeedback({ type: "err", text: "Select at least one request and a staff member." });
      return;
    }
    setBulkStaffBusy(true);
    setFeedback(null);
    try {
      for (const reqId of selectedReqIds) {
        await apiRequest(`/admin/leads/${reqId}/assign-staff`, {
          method: "POST",
          token,
          body: {
            assigned_to: staffId,
            duration: bulkStaffDuration,
          },
        });
      }
      setFeedback({
        type: "ok",
        text: `Assigned ${selectedReqIds.length} selected request(s) to staff!`,
      });
      setSelectedReqIds([]);
      qc.invalidateQueries({ queryKey: ["admin-plan-requests"] });
      qc.invalidateQueries({ queryKey: ["admin-leads"] });
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Bulk staff assignment failed." });
    } finally {
      setBulkStaffBusy(false);
    }
  };

  const handleAssignStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalReq || !assignStaffId) return;
    setAssignSaving(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message?: string }>(
        `/admin/leads/${assignModalReq.id}/assign-staff`,
        {
          method: "POST",
          token,
          body: {
            assigned_to: Number(assignStaffId),
            duration: assignDuration,
            remark: assignRemark.trim() || undefined,
          },
        },
      );
      setFeedback({
        type: "ok",
        text: res?.message || `Assigned ${assignModalReq.display_id} to staff!`,
      });
      setAssignModalReq(null);
      setAssignRemark("");
      qc.invalidateQueries({ queryKey: ["admin-plan-requests"] });
      qc.invalidateQueries({ queryKey: ["admin-leads"] });
    } catch (err: any) {
      setFeedback({ type: "err", text: err?.message || "Failed to assign staff." });
    } finally {
      setAssignSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Manual Package Assignment (Single or Multiple Members) */}
      <form
        onSubmit={handleManualAssign}
        className="rounded-2xl border border-[#E5D7C6] bg-white p-5 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-[#740018]" />
          <div>
            <h3 className="font-heading text-lg font-bold text-[#4A000E]">
              Manual Package Assignment (Make Premium)
            </h3>
            <p className="text-xs text-[#6E564C]">
              Enter a user name / ID / phone and click Search, select single or multiple users with checkboxes, and assign a package.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#846E65]" />
            <input
              type="text"
              value={memberSearchInput}
              onChange={(e) => setMemberSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setMemberSearch(memberSearchInput);
                }
              }}
              placeholder="Enter user name, ID, or phone…"
              className="w-full rounded-xl border border-[#DECBB8] bg-white py-2.5 pl-9 pr-3 text-xs focus:border-[#740018] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setMemberSearch(memberSearchInput)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#740018] bg-white px-4 py-2.5 font-ui text-xs font-semibold text-[#740018] hover:bg-[#FAF3EA]"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>

          <select
            value={manualPlanId}
            onChange={(e) => setManualPlanId(e.target.value ? Number(e.target.value) : "")}
            className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2.5 text-xs focus:border-[#740018] focus:outline-none"
          >
            <option value="">Select Package…</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — ₹{Number(p.price).toLocaleString("en-IN")} ({p.period || "30 Days"})
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={assigning || selectedMemberIds.length === 0}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#740018] px-4 py-2.5 font-ui text-xs font-semibold text-white transition-colors hover:bg-[#5C0013] disabled:opacity-60"
          >
            <Crown className="h-3.5 w-3.5 text-[#F89F4D]" />
            {assigning
              ? "Saving…"
              : selectedMemberIds.length > 0
                ? `Make Premium (${selectedMemberIds.length})`
                : "Save & Make Premium"}
          </button>
        </div>

        {members.length > 0 && (
          <div className="mt-3 max-h-52 overflow-y-auto rounded-xl border border-[#EAD8C7] bg-[#FDF9F4] p-2.5">
            <div className="mb-2 flex items-center justify-between border-b border-[#EAD8C7] pb-1.5 text-[11px] font-semibold text-[#4A000E]">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={members.length > 0 && members.every((m) => selectedMemberIds.includes(m.id))}
                  onChange={(e) =>
                    setSelectedMemberIds(e.target.checked ? members.map((m) => m.id) : [])
                  }
                  className="h-3.5 w-3.5 accent-[#740018]"
                />
                Select All ({members.length})
              </label>
              {selectedMemberIds.length > 0 && (
                <span className="text-[#740018]">{selectedMemberIds.length} selected</span>
              )}
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((m) => {
                const checked = selectedMemberIds.includes(m.id);
                return (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                      checked
                        ? "border-[#740018] bg-white"
                        : "border-transparent bg-white/70 hover:bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setSelectedMemberIds((prev) =>
                          e.target.checked ? [...prev, m.id] : prev.filter((id) => id !== m.id),
                        )
                      }
                      className="h-3.5 w-3.5 shrink-0 accent-[#740018]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#2D090F]">
                        {m.name}{" "}
                        {m.premium && (
                          <span className="text-[10px] font-bold text-[#B87414]">★ Premium</span>
                        )}
                      </p>
                      <p className="truncate text-[10px] text-[#846E65]">
                        {m.display_id} · {m.phone || m.email}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </form>

      {/* Requested Premium Users Table */}
      <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#A47133]" />
            <h3 className="font-heading text-lg font-bold text-[#4A000E]">
              Requested Premium Users ({filteredRequests.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#846E65]" />
              <input
                type="text"
                value={reqSearchInput}
                onChange={(e) => setReqSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    setReqSearch(reqSearchInput);
                  }
                }}
                placeholder="Search user name…"
                className="rounded-xl border border-[#DECBB8] bg-[#FAF3EA]/60 py-1.5 pl-8 pr-3 text-xs focus:border-[#740018] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setReqSearch(reqSearchInput)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#740018] px-3 py-1.5 font-ui text-xs font-semibold text-[#740018] hover:bg-[#FAF3EA]"
            >
              <Search className="h-3 w-3" />
              Search
            </button>
          </div>
        </div>

        {selectedReqIds.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F89F4D] bg-[#FAF3EA] px-3.5 py-2.5">
            <span className="text-xs font-semibold text-[#4A000E]">
              {selectedReqIds.length} user(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={bulkReqPlanId || plans[0]?.id || ""}
                onChange={(e) => setBulkReqPlanId(Number(e.target.value))}
                className="rounded-lg border border-[#DECBB8] bg-white px-2.5 py-1.5 text-xs"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{Number(p.price).toLocaleString("en-IN")})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={bulkReqBusy}
                onClick={handleBulkActivateRequests}
                className="inline-flex items-center gap-1 rounded-full bg-[#740018] px-4 py-1.5 font-ui text-xs font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
              >
                <Crown className="h-3.5 w-3.5 text-[#F89F4D]" />
                {bulkReqBusy ? "Updating…" : "Change / Enable Selected"}
              </button>

              {isAdmin && staffList.length > 0 && (
                <>
                  <select
                    value={bulkStaffId || staffList[0]?.id || ""}
                    onChange={(e) => setBulkStaffId(Number(e.target.value))}
                    className="rounded-lg border border-[#DECBB8] bg-white px-2.5 py-1.5 text-xs"
                  >
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        Staff: {s.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={bulkStaffDuration}
                    onChange={(e) => setBulkStaffDuration(e.target.value as any)}
                    className="rounded-lg border border-[#DECBB8] bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="today">Today</option>
                    <option value="24h">24 Hours</option>
                    <option value="3d">3 Days</option>
                    <option value="7d">7 Days</option>
                  </select>
                  <button
                    type="button"
                    disabled={bulkStaffBusy}
                    onClick={handleBulkAssignStaff}
                    className="inline-flex items-center gap-1 rounded-full border border-[#740018] bg-white px-4 py-1.5 font-ui text-xs font-semibold text-[#740018] hover:bg-[#740018] hover:text-white disabled:opacity-60"
                  >
                    {bulkStaffBusy ? "Assigning…" : "Assign Staff"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="mt-4 h-32 animate-pulse rounded-xl bg-[#FAF3EA]" />
        ) : filteredRequests.length === 0 ? (
          <p className="mt-4 text-sm text-[#846E65]">No plan requests found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAD8C7] text-[11px] uppercase tracking-wider text-[#6E564C]">
                  <th className="w-8 py-2.5 pr-2">
                    <input
                      type="checkbox"
                      checked={
                        filteredRequests.length > 0 &&
                        filteredRequests.every((r) => selectedReqIds.includes(r.id))
                      }
                      onChange={(e) =>
                        setSelectedReqIds(
                          e.target.checked ? filteredRequests.map((r) => r.id) : [],
                        )
                      }
                      className="h-3.5 w-3.5 accent-[#740018]"
                      aria-label="Select all requests"
                    />
                  </th>
                  <th className="py-2.5 pr-3">Request ID & Member</th>
                  <th className="py-2.5 pr-3">Contact</th>
                  <th className="py-2.5 pr-3">Requested Plan & Remarks</th>
                  <th className="py-2.5 pr-3">Status & Staff</th>
                  <th className="py-2.5 pr-3">Assign Package</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E7DA]">
                {filteredRequests.map((req) => {
                  const isHighlighted = highlightRequestId === req.id;
                  const chosenPlanId =
                    selectedPlans[req.id] ??
                    (isHighlighted && defaultPlanId ? defaultPlanId : null) ??
                    req.requested_plan_id ??
                    plans[0]?.id ??
                    "";
                  const isConverted = req.status === "Converted";
                  const isChecked = selectedReqIds.includes(req.id);

                  return (
                    <tr
                      key={req.id}
                      className={
                        isHighlighted
                          ? "bg-[#F89F4D]/15 ring-2 ring-inset ring-[#740018]"
                          : isChecked
                            ? "bg-[#FAF3EA]"
                            : "hover:bg-[#FAF3EA]/60"
                      }
                    >
                      <td className="py-3 pr-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) =>
                            setSelectedReqIds((prev) =>
                              e.target.checked
                                ? [...prev, req.id]
                                : prev.filter((id) => id !== req.id),
                            )
                          }
                          className="h-3.5 w-3.5 accent-[#740018]"
                          aria-label={`Select ${req.name}`}
                        />
                      </td>
                      <td className="py-3 pr-3">
                        <div className="mb-0.5 inline-block rounded bg-[#740018]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#740018]">
                          REQ: {req.display_id}
                        </div>
                        <div className="font-semibold text-[#2D090F]">
                          {req.name}{" "}
                          {req.is_premium && (
                            <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-[#F89F4D]/25 px-2 py-0.5 text-[10px] font-bold text-[#740018]">
                              <Crown className="h-2.5 w-2.5" />
                              Premium
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#846E65]">
                          {req.profile_id || req.display_id}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-[#4C2A24]">
                        <div>{req.phone}</div>
                        <div className="text-[11px] text-[#846E65]">{req.email}</div>
                      </td>
                      <td className="max-w-[230px] py-3 pr-3">
                        <span className="rounded-full bg-[#FAF3EA] px-2.5 py-1 font-semibold text-[#740018]">
                          {req.requested_plan_name || "Custom"}
                        </span>
                        {req.note && (
                          <p className="mt-1 line-clamp-2 text-[11px] text-[#4C2A24]" title={req.note}>
                            <strong>Remark:</strong> {req.note}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isConverted
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {req.status}
                        </span>
                        {req.assigned_staff_name && (
                          <div className="mt-1 text-[10px] font-semibold text-[#740018]">
                            Staff: {req.assigned_staff_name}
                          </div>
                        )}
                        {req.follow_up_at && (
                          <div className="text-[10px] text-[#846E65]">
                            Due: {new Date(req.follow_up_at).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <select
                          value={chosenPlanId}
                          onChange={(e) =>
                            setSelectedPlans((prev) => ({
                              ...prev,
                              [req.id]: Number(e.target.value),
                            }))
                          }
                          className="rounded-lg border border-[#DECBB8] bg-white px-2.5 py-1.5 text-xs"
                        >
                          {plans.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (₹{Number(p.price).toLocaleString("en-IN")})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === req.id || !req.user_id}
                            onClick={() => handleActivateRequest(req)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#740018] px-3.5 py-1.5 font-ui text-[11px] font-semibold text-white transition-colors hover:bg-[#5C0013] disabled:opacity-50"
                          >
                            <Crown className="h-3 w-3 text-[#F89F4D]" />
                            {busyId === req.id
                              ? "Activating…"
                              : isConverted
                                ? "Re-assign Plan"
                                : "Make Premium"}
                          </button>
                          {staffList.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setAssignModalReq(req);
                                setAssignStaffId(req.assigned_to ?? staffList[0]?.id ?? "");
                                setAssignDuration("24h");
                                setAssignRemark("");
                              }}
                              className="rounded-full border border-[#D4A36A] bg-white px-3 py-1 font-ui text-[10px] font-semibold text-[#4A000E] hover:bg-[#FAF3EA]"
                            >
                              Assign Staff & Remark
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {assignModalReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAssignStaffSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#EAD8C7] pb-2.5">
              <div>
                <h3 className="font-heading text-lg font-bold text-[#4A000E]">
                  Assign Staff & Duration
                </h3>
                <p className="font-mono text-xs font-semibold text-[#740018]">
                  REQ: {assignModalReq.display_id} · {assignModalReq.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalReq(null)}
                className="rounded-lg px-2 py-1 text-xs text-[#6E564C] hover:bg-[#FAF3EA]"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4C2A24]">
                Select Staff
              </label>
              <select
                required
                value={assignStaffId}
                onChange={(e) => setAssignStaffId(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs"
              >
                <option value="">Choose Staff…</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4C2A24]">
                Follow-up Duration
              </label>
              <select
                value={assignDuration}
                onChange={(e) => setAssignDuration(e.target.value as any)}
                className="w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs"
              >
                <option value="today">Today</option>
                <option value="24h">Within 24 Hours</option>
                <option value="3d">Within 3 Days</option>
                <option value="7d">Within 7 Days</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4C2A24]">
                Remark / Instruction for Staff
              </label>
              <textarea
                rows={3}
                value={assignRemark}
                onChange={(e) => setAssignRemark(e.target.value)}
                placeholder="e.g. Call user and confirm payment / plan details…"
                className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignModalReq(null)}
                className="rounded-xl border border-[#DECBB8] px-4 py-2 text-xs font-semibold text-[#6E564C]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assignSaving}
                className="rounded-xl bg-[#740018] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
              >
                {assignSaving ? "Assigning…" : "Assign to Staff"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
