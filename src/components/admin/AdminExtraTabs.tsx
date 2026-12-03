import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Database,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Link2,
  Phone,
  PhoneCall,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  UserCog,
  X,
} from "lucide-react";
import { apiRequest, apiUpload } from "@/lib/api";
import { ChangePasswordCard } from "@/components/account/ChangePasswordCard";

/* ─────────────────────────── CMS TAB ─────────────────────────── */

export function CmsTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [sub, setSub] = useState<"faqs" | "stories" | "blog" | "pages">("faqs");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const { data: faqs = [] } = useQuery({
    queryKey: ["admin-faqs", token],
    queryFn: () => apiRequest<any[]>("/admin/faqs", { token }),
    enabled: sub === "faqs",
  });
  const { data: stories = [] } = useQuery({
    queryKey: ["admin-stories", token],
    queryFn: () => apiRequest<any[]>("/admin/success-stories", { token }),
    enabled: sub === "stories",
  });
  const { data: blogs = [] } = useQuery({
    queryKey: ["admin-blogs", token],
    queryFn: () => apiRequest<any[]>("/admin/blog", { token }),
    enabled: sub === "blog",
  });
  const { data: pages = [] } = useQuery({
    queryKey: ["admin-pages", token],
    queryFn: () => apiRequest<any[]>("/admin/pages", { token }),
    enabled: sub === "pages",
  });

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sub === "faqs") {
      await apiRequest("/admin/faqs", { method: "POST", token, body: { question: title, answer: body } });
      qc.invalidateQueries({ queryKey: ["admin-faqs"] });
    } else if (sub === "stories") {
      await apiRequest("/admin/success-stories", {
        method: "POST",
        token,
        body: { couple_name: title, story: body },
      });
      qc.invalidateQueries({ queryKey: ["admin-stories"] });
    } else if (sub === "blog") {
      await apiRequest("/admin/blog", {
        method: "POST",
        token,
        body: { title, content: body, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
      });
      qc.invalidateQueries({ queryKey: ["admin-blogs"] });
    } else {
      await apiRequest("/admin/pages", {
        method: "POST",
        token,
        body: { title, body, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
      });
      qc.invalidateQueries({ queryKey: ["admin-pages"] });
    }
    setTitle("");
    setBody("");
  };

  const list =
    sub === "faqs"
      ? Array.isArray(faqs) ? faqs : []
      : sub === "stories"
      ? Array.isArray(stories) ? stories : []
      : sub === "blog"
      ? Array.isArray(blogs) ? blogs : []
      : Array.isArray(pages) ? pages : [];

  const endpoint =
    sub === "faqs"
      ? "/admin/faqs"
      : sub === "stories"
      ? "/admin/success-stories"
      : sub === "blog"
      ? "/admin/blog"
      : "/admin/pages";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { k: "faqs", label: "FAQs" },
            { k: "stories", label: "Success Stories" },
            { k: "blog", label: "Blog Posts" },
            { k: "pages", label: "Static Pages" },
          ] as const
        ).map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setSub(t.k)}
            className={`rounded-full px-4 py-1.5 font-ui text-xs font-semibold ${
              sub === t.k ? "bg-[#740018] text-white" : "border border-[#DECBB8] bg-white text-[#4A000E]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={addItem} className="space-y-3 rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
          <FileText className="h-4 w-4 text-[#740018]" />
          Add New {sub === "faqs" ? "FAQ" : sub === "stories" ? "Success Story" : sub === "blog" ? "Blog Post" : "Page"}
        </h3>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={sub === "faqs" ? "Question" : sub === "stories" ? "Couple Name" : "Title"}
          className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={sub === "faqs" ? "Answer" : "Content / Story"}
          className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Save
        </button>
      </form>

      <div className="space-y-2.5">
        {list.map((item: any) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-[#E5D7C6] bg-white p-4"
          >
            <div>
              <p className="font-heading text-sm font-bold text-[#4A000E]">
                {item.question || item.couple_name || item.title}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-[#6E564C]">
                {item.answer || item.story || item.content || item.body}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await apiRequest(`${endpoint}/${item.id}`, { method: "DELETE", token });
                qc.invalidateQueries({ queryKey: [`admin-${sub === "stories" ? "stories" : sub === "blog" ? "blogs" : sub}`] });
              }}
              className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── REFERENCE DATA TAB ─────────────────────────── */

export function ReferenceDataTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [kind, setKind] = useState<
    "religions" | "castes" | "map-castes" | "states" | "cities" | "map-cities" | "blood-groups"
  >("religions");
  const [name, setName] = useState("");
  const [religionId, setReligionId] = useState<string>("");
  const [stateId, setStateId] = useState<string>("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editReligionId, setEditReligionId] = useState<string>("");
  const [editStateId, setEditStateId] = useState<string>("");

  // For Map Castes / Map Cities tabs
  const [mapReligionId, setMapReligionId] = useState<string>("");
  const [selectedCasteIds, setSelectedCasteIds] = useState<number[] | null>(null);
  const [mapStateId, setMapStateId] = useState<string>("");
  const [selectedCityIds, setSelectedCityIds] = useState<number[] | null>(null);
  const [savingMap, setSavingMap] = useState(false);
  const [mapMsg, setMapMsg] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["admin-ref", token],
    queryFn: () => apiRequest<any>("/admin/reference", { token }),
  });

  const religions: any[] = data?.religions ?? [];
  const castes: any[] = data?.castes ?? [];
  const states: any[] = data?.states ?? [];
  const cities: any[] = data?.cities ?? [];
  const activeReligionId = mapReligionId || (religions[0]?.id ? String(religions[0].id) : "");
  const activeStateId = mapStateId || (states[0]?.id ? String(states[0].id) : "");

  const items: any[] =
    kind === "religions"
      ? religions
      : kind === "castes"
      ? castes
      : kind === "states"
      ? states
      : kind === "cities"
      ? cities
      : data?.blood_groups ?? data?.bloodGroups ?? [];

  const mappedIdsForReligion = castes
    .filter((c) => String(c.religion_id) === activeReligionId)
    .map((c) => c.id);
  const currentCheckedIds = selectedCasteIds ?? mappedIdsForReligion;

  const mappedIdsForState = cities
    .filter((c) => String(c.state_id) === activeStateId)
    .map((c) => c.id);
  const currentCheckedCityIds = selectedCityIds ?? mappedIdsForState;

  const addRef = async (e: React.FormEvent) => {
    e.preventDefault();
    const body: Record<string, any> = { name };
    if (kind === "castes") {
      body.religion_id = Number(religionId || religions[0]?.id);
    } else if (kind === "cities") {
      body.state_id = Number(stateId || states[0]?.id);
    }
    await apiRequest(`/admin/reference/${kind}`, { method: "POST", token, body });
    setName("");
    qc.invalidateQueries({ queryKey: ["admin-ref"] });
  };

  const saveEdit = async (item: any) => {
    const body: Record<string, any> = { name: editName };
    if (kind === "castes" || kind === "map-castes") {
      body.religion_id = Number(editReligionId || item.religion_id || religions[0]?.id);
    } else if (kind === "cities" || kind === "map-cities") {
      body.state_id = Number(editStateId || item.state_id || states[0]?.id);
    }
    const targetKind =
      kind === "map-castes" ? "castes" : kind === "map-cities" ? "cities" : kind;
    await apiRequest(`/admin/reference/${targetKind}/${item.id}`, {
      method: "PUT",
      token,
      body,
    });
    setEditingId(null);
    qc.invalidateQueries({ queryKey: ["admin-ref"] });
  };

  const saveCasteMapping = async () => {
    if (!activeReligionId) return;
    setSavingMap(true);
    setMapMsg(null);
    try {
      const targetRelId = Number(activeReligionId);
      const toAssign = castes.filter(
        (c) => currentCheckedIds.includes(c.id) && Number(c.religion_id) !== targetRelId
      );
      for (const c of toAssign) {
        await apiRequest(`/admin/reference/castes/${c.id}`, {
          method: "PUT",
          token,
          body: { name: c.name, religion_id: targetRelId },
        });
      }
      setSelectedCasteIds(null);
      setMapMsg(`Saved ${currentCheckedIds.length} caste(s) mapped to selected religion.`);
      qc.invalidateQueries({ queryKey: ["admin-ref"] });
    } finally {
      setSavingMap(false);
    }
  };

  const saveCityMapping = async () => {
    if (!activeStateId) return;
    setSavingMap(true);
    setMapMsg(null);
    try {
      const targetStateId = Number(activeStateId);
      const toAssign = cities.filter(
        (c) => currentCheckedCityIds.includes(c.id) && Number(c.state_id) !== targetStateId
      );
      for (const c of toAssign) {
        await apiRequest(`/admin/reference/cities/${c.id}`, {
          method: "PUT",
          token,
          body: { name: c.name, state_id: targetStateId },
        });
      }
      setSelectedCityIds(null);
      setMapMsg(`Saved ${currentCheckedCityIds.length} city(s) mapped to selected state.`);
      qc.invalidateQueries({ queryKey: ["admin-ref"] });
    } finally {
      setSavingMap(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { k: "religions", label: "Religions" },
            { k: "castes", label: "Castes" },
            { k: "map-castes", label: "Map Castes" },
            { k: "states", label: "States" },
            { k: "cities", label: "Cities" },
            { k: "map-cities", label: "Map Cities" },
            { k: "blood-groups", label: "Blood Groups" },
          ] as const
        ).map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => {
              setKind(t.k);
              setEditingId(null);
              setSelectedCasteIds(null);
              setSelectedCityIds(null);
              setMapMsg(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-ui text-xs font-semibold ${
              kind === t.k
                ? "bg-[#740018] text-white"
                : "border border-[#DECBB8] bg-white text-[#4A000E]"
            }`}
          >
            {(t.k === "map-castes" || t.k === "map-cities") && <Link2 className="h-3.5 w-3.5" />}
            {t.label}
          </button>
        ))}
      </div>

      {kind === "map-castes" ? (
        <div className="space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="font-ui text-xs font-semibold text-[#4A000E]">
                Select Religion:
              </label>
              <select
                value={activeReligionId}
                onChange={(e) => {
                  setMapReligionId(e.target.value);
                  setSelectedCasteIds(null);
                  setMapMsg(null);
                }}
                className="rounded-xl border border-[#DECBB8] bg-[#FAF3EA] px-3.5 py-2 font-ui text-xs font-semibold text-[#2D090F]"
              >
                {religions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={savingMap}
              onClick={saveCasteMapping}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {savingMap ? "Saving…" : "Save Mapping"}
            </button>
          </div>

          {mapMsg && (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
              {mapMsg}
            </p>
          )}

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {castes.map((c: any) => {
              const checked = currentCheckedIds.includes(c.id);
              const isEditing = editingId === c.id;
              return (
                <div
                  key={c.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors ${
                    checked
                      ? "border-[#F89F4D] bg-[#FAF3EA]"
                      : "border-[#E5D7C6] bg-white"
                  }`}
                >
                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-1.5">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-lg border border-[#DECBB8] px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(c)}
                        className="rounded-lg bg-[#740018] p-1 text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg p-1 text-[#6E564C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-xs font-medium text-[#2D090F]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const base = currentCheckedIds;
                            setSelectedCasteIds(
                              e.target.checked
                                ? [...base, c.id]
                                : base.filter((id) => id !== c.id)
                            );
                          }}
                          className="h-4 w-4 accent-[#740018]"
                        />
                        <span>{c.name}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setEditName(c.name);
                          setEditReligionId(String(c.religion_id ?? activeReligionId));
                        }}
                        className="rounded-lg p-1 text-[#740018] hover:bg-white"
                        title="Edit caste"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : kind === "map-cities" ? (
        <div className="space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="font-ui text-xs font-semibold text-[#4A000E]">
                Select State:
              </label>
              <select
                value={activeStateId}
                onChange={(e) => {
                  setMapStateId(e.target.value);
                  setSelectedCityIds(null);
                  setMapMsg(null);
                }}
                className="rounded-xl border border-[#DECBB8] bg-[#FAF3EA] px-3.5 py-2 font-ui text-xs font-semibold text-[#2D090F]"
              >
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={savingMap}
              onClick={saveCityMapping}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {savingMap ? "Saving…" : "Save Mapping"}
            </button>
          </div>

          {mapMsg && (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
              {mapMsg}
            </p>
          )}

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((c: any) => {
              const checked = currentCheckedCityIds.includes(c.id);
              const isEditing = editingId === c.id;
              return (
                <div
                  key={c.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors ${
                    checked
                      ? "border-[#F89F4D] bg-[#FAF3EA]"
                      : "border-[#E5D7C6] bg-white"
                  }`}
                >
                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-1.5">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-lg border border-[#DECBB8] px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(c)}
                        className="rounded-lg bg-[#740018] p-1 text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg p-1 text-[#6E564C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-xs font-medium text-[#2D090F]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const base = currentCheckedCityIds;
                            setSelectedCityIds(
                              e.target.checked
                                ? [...base, c.id]
                                : base.filter((id) => id !== c.id)
                            );
                          }}
                          className="h-4 w-4 accent-[#740018]"
                        />
                        <span>{c.name}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setEditName(c.name);
                          setEditStateId(String(c.state_id ?? activeStateId));
                        }}
                        className="rounded-lg p-1 text-[#740018] hover:bg-white"
                        title="Edit city"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <form onSubmit={addRef} className="flex flex-wrap gap-2 rounded-2xl border border-[#E5D7C6] bg-white p-4">
            <Database className="mt-2 h-4 w-4 shrink-0 text-[#740018]" />
            {kind === "castes" && (
              <select
                value={religionId || (religions[0]?.id ? String(religions[0].id) : "")}
                onChange={(e) => setReligionId(e.target.value)}
                className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs font-medium"
              >
                {religions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            )}
            {kind === "cities" && (
              <select
                value={stateId || (states[0]?.id ? String(states[0].id) : "")}
                onChange={(e) => setStateId(e.target.value)}
                className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs font-medium"
              >
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Add new ${kind.replace("-", " ")}…`}
              className="flex-1 rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white"
            >
              Add
            </button>
          </form>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item: any) => {
              const isEditing = editingId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E5D7C6] bg-white px-4 py-3"
                >
                  {isEditing ? (
                    <div className="flex flex-1 flex-wrap items-center gap-1.5">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="min-w-0 flex-1 rounded-lg border border-[#DECBB8] px-2 py-1 text-xs"
                      />
                      {kind === "castes" && (
                        <select
                          value={editReligionId}
                          onChange={(e) => setEditReligionId(e.target.value)}
                          className="rounded-lg border border-[#DECBB8] px-2 py-1 text-xs"
                        >
                          {religions.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      )}
                      {kind === "cities" && (
                        <select
                          value={editStateId}
                          onChange={(e) => setEditStateId(e.target.value)}
                          className="rounded-lg border border-[#DECBB8] px-2 py-1 text-xs"
                        >
                          {states.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={() => saveEdit(item)}
                        className="rounded-lg bg-[#740018] p-1 text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg p-1 text-[#6E564C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <span className="block truncate font-ui text-sm font-medium text-[#2D090F]">
                          {item.name}
                        </span>
                        {kind === "castes" && item.religion?.name && (
                          <span className="text-[10px] text-[#846E65]">{item.religion.name}</span>
                        )}
                        {kind === "cities" && item.state?.name && (
                          <span className="text-[10px] text-[#846E65]">{item.state.name}</span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditName(item.name);
                            setEditReligionId(String(item.religion_id ?? religions[0]?.id ?? ""));
                            setEditStateId(String(item.state_id ?? states[0]?.id ?? ""));
                          }}
                          className="rounded-lg p-1 text-[#740018] hover:bg-[#FAF3EA]"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await apiRequest(`/admin/reference/${kind}/${item.id}/toggle`, {
                              method: "POST",
                              token,
                            });
                            qc.invalidateQueries({ queryKey: ["admin-ref"] });
                          }}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            item.is_active !== false
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {item.is_active !== false ? "Active" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await apiRequest(`/admin/reference/${kind}/${item.id}`, {
                              method: "DELETE",
                              token,
                            });
                            qc.invalidateQueries({ queryKey: ["admin-ref"] });
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────── STAFF & ROLES TAB ─────────────────────────── */

export function StaffAndRolesTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [editingStaffId, setEditingStaffId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [staffRole, setStaffRole] = useState("staff");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [staffMsg, setStaffMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingRoleId, setEditingRoleId] = useState<number | null>(null);
  const [roleName, setRoleName] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);
  const [roleMsg, setRoleMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [selectedPerfStaffId, setSelectedPerfStaffId] = useState<number | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);
  const weekAgoIso = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  const [perfFrom, setPerfFrom] = useState(weekAgoIso);
  const [perfTo, setPerfTo] = useState(todayIso);
  const [leadTopic, setLeadTopic] = useState<Record<number, string>>({});
  const [leadConvertedId, setLeadConvertedId] = useState<Record<number, string>>({});
  const [trackStaffId, setTrackStaffId] = useState<string>("");
  const [trackDate, setTrackDate] = useState<string>("");

  const { data: trackingData } = useQuery({
    queryKey: ["admin-staff-tracking", token, trackStaffId, trackDate],
    queryFn: () => {
      const params = new URLSearchParams();
      if (trackStaffId) params.set("staff_id", trackStaffId);
      if (trackDate) params.set("date", trackDate);
      const qs = params.toString();
      return apiRequest<{ staff?: any[]; days?: any[] }>(
        `/admin/staff-tracking${qs ? `?${qs}` : ""}`,
        { token },
      );
    },
  });

  const { data: perfData, isLoading: loadingPerf } = useQuery({
    queryKey: ["staff-perf", token, selectedPerfStaffId, perfFrom, perfTo],
    queryFn: () =>
      apiRequest<any>(
        `/admin/staff/${selectedPerfStaffId}/performance?from=${perfFrom}&to=${perfTo}`,
        { token },
      ),
    enabled: selectedPerfStaffId !== null,
  });

  const { data: staffDetail } = useQuery({
    queryKey: ["staff-detail", token, selectedPerfStaffId],
    queryFn: () => apiRequest<any>(`/admin/staff/${selectedPerfStaffId}`, { token }),
    enabled: selectedPerfStaffId !== null,
  });

  const { data: staff = [] } = useQuery({
    queryKey: ["admin-staff", token],
    queryFn: () => apiRequest<any>("/admin/staff", { token }),
  });
  const { data: roles = [] } = useQuery({
    queryKey: ["admin-roles", token],
    queryFn: () => apiRequest<any>("/admin/roles", { token }),
  });
  const { data: permissions = [] } = useQuery({
    queryKey: ["admin-permissions", token],
    queryFn: () => apiRequest<any>("/admin/permissions", { token }),
  });

  const staffList = Array.isArray(staff) ? staff : (staff?.data ?? []);
  const roleList = Array.isArray(roles) ? roles : (roles?.data ?? []);
  const permList: any[] = Array.isArray(permissions) ? permissions : (permissions?.data ?? []);
  const assignableRoles = roleList.filter(
    (r: any) => !["super-admin", "admin"].includes(String(r.name || "").toLowerCase()),
  );
  const systemRoles = new Set(["super-admin", "admin", "manager", "staff"]);

  const resetStaffForm = () => {
    setEditingStaffId(null);
    setName("");
    setEmail("");
    setPhone("");
    setStaffRole("staff");
    setPassword("");
    setConfirmPassword("");
    setShowPass(false);
    setShowConfirmPass(false);
  };

  const saveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffMsg(null);
    if (!editingStaffId && password.length < 8) {
      setStaffMsg({ type: "err", text: "Password must be at least 8 characters." });
      return;
    }
    if (password && password.length < 8) {
      setStaffMsg({ type: "err", text: "Password must be at least 8 characters." });
      return;
    }
    if (password !== confirmPassword) {
      setStaffMsg({ type: "err", text: "Password and Confirm Password do not match." });
      return;
    }

    try {
      if (editingStaffId) {
        const body: Record<string, any> = { name, email, phone: phone || null, role: staffRole };
        if (password) body.password = password;
        await apiRequest(`/admin/staff/${editingStaffId}`, { method: "PUT", token, body });
        setStaffMsg({ type: "ok", text: "Staff member updated." });
      } else {
        await apiRequest("/admin/staff", {
          method: "POST",
          token,
          body: { name, email, phone: phone || null, password, role: staffRole },
        });
        setStaffMsg({ type: "ok", text: "Staff member added." });
      }
      resetStaffForm();
      qc.invalidateQueries({ queryKey: ["admin-staff"] });
    } catch (err: any) {
      setStaffMsg({ type: "err", text: err?.message || "Could not save staff member." });
    }
  };

  const startEditStaff = (s: any) => {
    setEditingStaffId(s.id);
    setName(s.name || "");
    setEmail(s.email || "");
    setPhone(s.phone || "");
    const assigned = Array.isArray(s.roles) && s.roles[0]?.name ? s.roles[0].name : s.role || "staff";
    setStaffRole(assigned === "admin" ? "staff" : assigned);
    setPassword("");
    setConfirmPassword("");
    setStaffMsg(null);
  };

  const resetRoleForm = () => {
    setEditingRoleId(null);
    setRoleName("");
    setSelectedPerms([]);
  };

  const saveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleMsg(null);
    try {
      if (editingRoleId) {
        await apiRequest(`/admin/roles/${editingRoleId}`, {
          method: "PUT",
          token,
          body: { name: roleName, permissions: selectedPerms },
        });
        setRoleMsg({ type: "ok", text: "Role updated." });
      } else {
        await apiRequest("/admin/roles", {
          method: "POST",
          token,
          body: { name: roleName, permissions: selectedPerms },
        });
        setRoleMsg({ type: "ok", text: "Role created." });
      }
      resetRoleForm();
      qc.invalidateQueries({ queryKey: ["admin-roles"] });
    } catch (err: any) {
      setRoleMsg({ type: "err", text: err?.message || "Could not save role." });
    }
  };

  const togglePerm = (permName: string) => {
    setSelectedPerms((prev) =>
      prev.includes(permName) ? prev.filter((p) => p !== permName) : [...prev, permName],
    );
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveStaff} className="space-y-3 rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
            <UserCog className="h-4 w-4 text-[#740018]" />
            {editingStaffId ? "Edit Staff Member" : "Add Staff Member"}
          </h3>
          {editingStaffId && (
            <button
              type="button"
              onClick={resetStaffForm}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DECBB8] px-2.5 py-1 text-xs font-medium text-[#6E564C] hover:bg-[#FAF3EA]"
            >
              <X className="h-3.5 w-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs focus:border-[#740018] focus:outline-none"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="rounded-xl border border-[#DECBB8] px-3 py-2 text-xs focus:border-[#740018] focus:outline-none"
          />
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#846E65]" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile Number"
              className="w-full rounded-xl border border-[#DECBB8] py-2 pl-8 pr-3 text-xs focus:border-[#740018] focus:outline-none"
            />
          </div>
          <select
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value)}
            className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs capitalize focus:border-[#740018] focus:outline-none"
          >
            {assignableRoles.length > 0 ? (
              assignableRoles.map((r: any) => (
                <option key={r.id || r.name} value={r.name}>
                  Role: {r.name}
                </option>
              ))
            ) : (
              <>
                <option value="staff">Role: staff</option>
                <option value="manager">Role: manager</option>
              </>
            )}
          </select>

          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required={!editingStaffId}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={editingStaffId ? "New Password (optional)" : "Password (min 8 chars)"}
              className="w-full rounded-xl border border-[#DECBB8] py-2 pl-3 pr-9 text-xs focus:border-[#740018] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#846E65] hover:text-[#4A000E]"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="relative">
            <input
              type={showConfirmPass ? "text" : "password"}
              required={!editingStaffId || password.length > 0}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full rounded-xl border border-[#DECBB8] py-2 pl-3 pr-9 text-xs focus:border-[#740018] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPass((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#846E65] hover:text-[#4A000E]"
              aria-label={showConfirmPass ? "Hide confirm password" : "Show confirm password"}
            >
              {showConfirmPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {staffMsg ? (
            <p className={`text-xs font-medium ${staffMsg.type === "ok" ? "text-emerald-700" : "text-red-600"}`}>
              {staffMsg.text}
            </p>
          ) : (
            <span className="text-[11px] text-[#846E65]">Enter password twice to confirm.</span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#740018] px-4 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5E0013]"
          >
            <Plus className="h-3.5 w-3.5" />
            {editingStaffId ? "Update Staff" : "Add Staff"}
          </button>
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
            <UserCog className="h-4 w-4 text-[#740018]" />
            Staff Members ({staffList.length})
          </h3>
          <div className="mt-3 space-y-2">
            {staffList.map((s: any) => {
              const sid = s.staffId ?? s.id;
              return (
                <div key={sid} className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF3EA] p-3 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-[#2D090F]">{s.name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          s.status === "Active"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-white text-[#6E564C]"
                        }`}
                      >
                        {s.status || "Inactive"}
                      </span>
                    </div>
                    <p className="truncate text-[#6E564C]">
                      {s.email} {s.mobile || s.phone ? `· ${s.mobile || s.phone}` : ""}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      <span className="rounded-full bg-[#740018]/10 px-2 py-0.5 capitalize text-[#740018]">
                        {Array.isArray(s.roles) && s.roles[0]?.name ? s.roles[0].name : s.role || "staff"}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[#4A000E]">
                        Calls/Leads: {s.leads ?? 0}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">
                        Converted: {s.conversions ?? 0}
                      </span>
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-red-700">
                        Rejected: {s.rejected ?? 0}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedPerfStaffId(selectedPerfStaffId === sid ? null : sid)}
                      className={`rounded-lg p-1.5 ${
                        selectedPerfStaffId === sid
                          ? "bg-[#740018] text-white"
                          : "text-[#740018] hover:bg-white"
                      }`}
                      title="View performance & attendance"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditStaff({ ...s, id: sid, phone: s.mobile || s.phone })}
                      className="rounded-lg p-1.5 text-[#740018] hover:bg-white"
                      title="Edit staff"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/admin/staff/${sid}`, { method: "DELETE", token });
                        qc.invalidateQueries({ queryKey: ["admin-staff"] });
                      }}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-white"
                      title="Delete staff"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
              <ShieldCheck className="h-4 w-4 text-[#740018]" />
              Roles & Permissions ({roleList.length})
            </h3>
            {editingRoleId && (
              <button
                type="button"
                onClick={resetRoleForm}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DECBB8] px-2.5 py-1 text-xs font-medium text-[#6E564C] hover:bg-[#FAF3EA]"
              >
                <X className="h-3.5 w-3.5" /> New Role
              </button>
            )}
          </div>

          <form onSubmit={saveRole} className="space-y-3 rounded-xl border border-[#DECBB8] bg-[#FAF3EA]/60 p-3.5">
            <div className="flex gap-2">
              <input
                type="text"
                required
                disabled={Boolean(editingRoleId && systemRoles.has(roleName.toLowerCase()))}
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                placeholder="Role name (e.g. verifier)"
                className="flex-1 rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs disabled:opacity-60"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#740018] px-4 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5E0013]"
              >
                {editingRoleId ? "Update Role" : "Create Role"}
              </button>
            </div>
            {permList.length > 0 && (
              <div className="max-h-36 overflow-y-auto rounded-lg border border-[#DECBB8] bg-white p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#4A000E]">
                  <span>Permissions ({selectedPerms.length}/{permList.length})</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPerms(
                        selectedPerms.length === permList.length ? [] : permList.map((p: any) => p.name),
                      )
                    }
                    className="text-[#740018] underline"
                  >
                    {selectedPerms.length === permList.length ? "Clear all" : "Select all"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {permList.map((p: any) => (
                    <label key={p.id || p.name} className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#4C2A24]">
                      <input
                        type="checkbox"
                        checked={selectedPerms.includes(p.name)}
                        onChange={() => togglePerm(p.name)}
                        className="accent-[#740018]"
                      />
                      <span className="truncate">{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            {roleMsg && (
              <p className={`text-xs font-medium ${roleMsg.type === "ok" ? "text-emerald-700" : "text-red-600"}`}>
                {roleMsg.text}
              </p>
            )}
          </form>

          <div className="space-y-2">
            {roleList.map((r: any) => {
              const isSys = systemRoles.has(String(r.name || "").toLowerCase());
              return (
                <div key={r.id || r.name} className="flex items-center justify-between rounded-xl bg-[#FAF3EA] p-3 text-xs">
                  <div>
                    <p className="font-semibold capitalize text-[#4A000E]">{r.name}</p>
                    <p className="mt-0.5 text-[#6E564C]">
                      {Array.isArray(r.permissions) ? `${r.permissions.length} permissions` : "Configured role"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoleId(r.id);
                        setRoleName(r.name || "");
                        setSelectedPerms(
                          Array.isArray(r.permissions) ? r.permissions.map((p: any) => (typeof p === "string" ? p : p.name)) : [],
                        );
                        setRoleMsg(null);
                      }}
                      className="rounded-lg p-1.5 text-[#740018] hover:bg-white"
                      title="Edit role"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    {!isSys && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/admin/roles/${r.id}`, { method: "DELETE", token });
                          qc.invalidateQueries({ queryKey: ["admin-roles"] });
                        }}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-white"
                        title="Delete role"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Staff Performance, Attendance Log & Daily Call Breakdown */}
      {selectedPerfStaffId !== null && (
        <div className="space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
                <PhoneCall className="h-4 w-4 text-[#740018]" />
                {perfData?.staff?.name || "Staff"} — Performance, Attendance & Daily Call Log
              </h3>
              <p className="text-xs text-[#6E564C]">
                Login: {perfData?.staff?.loginTime || "N/A"} · Logout: {perfData?.staff?.logoutTime || "N/A"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="date"
                value={perfFrom}
                onChange={(e) => setPerfFrom(e.target.value)}
                className="rounded-lg border border-[#DECBB8] px-2.5 py-1.5"
              />
              <span>to</span>
              <input
                type="date"
                value={perfTo}
                onChange={(e) => setPerfTo(e.target.value)}
                className="rounded-lg border border-[#DECBB8] px-2.5 py-1.5"
              />
              <button
                type="button"
                onClick={() => setSelectedPerfStaffId(null)}
                className="rounded-lg border border-[#DECBB8] px-2.5 py-1.5 text-[#6E564C]"
              >
                Close
              </button>
            </div>
          </div>

          {loadingPerf ? (
            <p className="text-xs text-[#846E65]">Loading staff performance…</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-xl bg-[#FAF3EA] p-3 text-center">
                  <p className="font-heading text-xl font-bold text-[#4A000E]">
                    {perfData?.summary?.present_days ?? 0}
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#6E564C]">Present Days</p>
                </div>
                <div className="rounded-xl bg-[#FAF3EA] p-3 text-center">
                  <p className="font-heading text-xl font-bold text-[#4A000E]">
                    {perfData?.summary?.absent_days ?? 0}
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#6E564C]">Absent Days</p>
                </div>
                <div className="rounded-xl bg-[#FAF3EA] p-3 text-center">
                  <p className="font-heading text-xl font-bold text-[#740018]">
                    {perfData?.summary?.contacted ?? 0}
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-[#6E564C]">Calls Made</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 text-center">
                  <p className="font-heading text-xl font-bold text-emerald-700">
                    {perfData?.summary?.conversions ?? 0}
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-emerald-800">Converted</p>
                </div>
                <div className="rounded-xl bg-red-50 p-3 text-center">
                  <p className="font-heading text-xl font-bold text-red-700">
                    {perfData?.staff?.rejected ?? 0}
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-red-700">Rejected</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E5D7C6]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF3EA] font-ui text-[11px] text-[#4A000E]">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Attendance</th>
                      <th className="px-3 py-2">Check-In / Out</th>
                      <th className="px-3 py-2">Calls Made</th>
                      <th className="px-3 py-2">Leads Handled</th>
                      <th className="px-3 py-2">Converted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E6DA]">
                    {(perfData?.days ?? []).map((d: any) => (
                      <tr key={d.date}>
                        <td className="px-3 py-2 font-medium text-[#2D090F]">{d.date}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              d.present
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {d.present ? "Present" : "Absent"}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-[#6E564C]">
                          {d.login_at ? `${d.login_at} – ${d.logout_at || "Active"}` : "—"}
                        </td>
                        <td className="px-3 py-2 font-semibold text-[#740018]">{d.calls_made ?? 0}</td>
                        <td className="px-3 py-2 text-[#4C2A24]">{d.leads_handled ?? 0}</td>
                        <td className="px-3 py-2 font-semibold text-emerald-700">{d.conversions ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {Array.isArray(staffDetail?.assignedLeadsList) && staffDetail.assignedLeadsList.length > 0 && (
                <div>
                  <h4 className="mb-2 font-heading text-sm font-bold text-[#4A000E]">
                    Assigned Leads — Daily Topic & Converted User ID
                  </h4>
                  <div className="space-y-2">
                    {staffDetail.assignedLeadsList.map((l: any) => (
                      <div
                        key={l.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF3EA] p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#2D090F]">
                            {l.name} · {l.phone}
                          </p>
                          <p className="text-[11px] text-[#6E564C]">
                            Status: <strong>{l.status}</strong> · {l.createdAt}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="Daily topic / call note"
                            value={leadTopic[l.id] || ""}
                            onChange={(e) => setLeadTopic((p) => ({ ...p, [l.id]: e.target.value }))}
                            className="rounded-lg border border-[#DECBB8] bg-white px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            placeholder="Converted User ID"
                            value={leadConvertedId[l.id] || ""}
                            onChange={(e) =>
                              setLeadConvertedId((p) => ({ ...p, [l.id]: e.target.value }))
                            }
                            className="w-32 rounded-lg border border-[#DECBB8] bg-white px-2 py-1 text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const parts = [];
                              if (leadTopic[l.id]) parts.push(`[TOPIC:${leadTopic[l.id]}]`);
                              if (leadConvertedId[l.id]) parts.push(`[USER_ID:${leadConvertedId[l.id]}]`);
                              if (parts.length === 0) return;
                              await apiRequest(`/admin/leads/${l.id}/notes`, {
                                method: "POST",
                                token,
                                body: { note: parts.join(" ") },
                              });
                              if (leadConvertedId[l.id]) {
                                await apiRequest(`/admin/leads/${l.id}`, {
                                  method: "PUT",
                                  token,
                                  body: { status: "Converted" },
                                });
                              }
                              setLeadTopic((p) => ({ ...p, [l.id]: "" }));
                              qc.invalidateQueries({ queryKey: ["staff-detail"] });
                              qc.invalidateQueries({ queryKey: ["admin-leads"] });
                            }}
                            className="rounded-lg bg-[#740018] px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            Save
                          </button>
                          {leadConvertedId[l.id] && (
                            <Link
                              to="/profiles/$id"
                              params={{ id: leadConvertedId[l.id].trim() }}
                              className="rounded-lg bg-[#F89F4D] px-2.5 py-1 text-[11px] font-bold text-[#2D090F]"
                            >
                              Open Profile
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Day-Wise Staff Follow-Up & Remark Tracking */}
      <div className="space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#4A000E]">
              Day-Wise Staff Follow-Up & Remarks
            </h3>
            <p className="text-xs text-[#6E564C]">
              Track every staff member&apos;s daily calls, remarks, and lead/request updates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={trackStaffId}
              onChange={(e) => setTrackStaffId(e.target.value)}
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-1.5 text-xs"
            >
              <option value="">All Staff</option>
              {staffList.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={trackDate}
              onChange={(e) => setTrackDate(e.target.value)}
              className="rounded-xl border border-[#DECBB8] px-3 py-1.5 text-xs"
            />
            {trackDate && (
              <button
                type="button"
                onClick={() => setTrackDate("")}
                className="rounded-xl border border-[#DECBB8] px-2.5 py-1.5 text-xs text-[#6E564C]"
              >
                All Dates
              </button>
            )}
          </div>
        </div>

        {(trackingData?.days ?? []).length === 0 ? (
          <p className="text-xs text-[#846E65]">No staff follow-up remarks found for this filter.</p>
        ) : (
          <div className="space-y-3">
            {(trackingData?.days ?? []).map((day: any) => (
              <div key={day.date} className="rounded-xl border border-[#EAD8C7] bg-[#FDF9F4] p-3.5">
                <div className="mb-2 flex items-center justify-between border-b border-[#EAD8C7] pb-1.5">
                  <span className="font-heading text-sm font-bold text-[#4A000E]">{day.date}</span>
                  <span className="rounded-full bg-[#740018]/10 px-2.5 py-0.5 font-ui text-[10px] font-bold text-[#740018]">
                    {day.count} update(s)
                  </span>
                </div>
                <div className="space-y-1.5">
                  {(day.items ?? []).map((item: any) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-[#EAD8C7] bg-white px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-[#740018]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#740018]">
                            REQ: {item.request_id}
                          </span>
                          <span className="font-semibold text-[#2D090F]">{item.lead_name}</span>
                          <span className="text-[11px] text-[#846E65]">{item.lead_phone}</span>
                          <span className="rounded-full bg-[#FAF3EA] px-2 py-0.5 text-[10px] font-semibold text-[#740018]">
                            {item.lead_status}
                          </span>
                        </div>
                        <p className="mt-1 text-[#4C2A24]">{item.remark}</p>
                      </div>
                      <div className="text-right text-[10px] text-[#846E65]">
                        <p className="font-semibold text-[#4A000E]">{item.staff_name}</p>
                        <p>{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── REPORTS & BULK UPLOAD TAB ─────────────────────────── */

function parseCsvText(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const clean = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  return rows.slice(1).map((cols) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = cols[idx] ?? "";
    });
    return obj;
  });
}

function splitList(val?: string): string[] {
  if (!val) return [];
  return val
    .split(/[|;,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function baseName(filename: string): string {
  return filename.toLowerCase().replace(/\.[^.]+$/, "");
}

export function ReportsAndBulkTab({ token }: { token: string }) {
  const qc = useQueryClient();
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([]);
  const [csvName, setCsvName] = useState<string>("");
  const [profileFiles, setProfileFiles] = useState<File[]>([]);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [result, setResult] = useState<{
    message?: string;
    created?: any[];
    skipped?: any[];
    errors?: string[];
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const matchProfileFile = (row: Record<string, string>): File | undefined => {
    const target = (row.profile_pic_filename || row.photo_filename || row.profile_pic || row.photo || "").trim().toLowerCase();
    if (target) {
      const exact = profileFiles.find((f) => f.name.toLowerCase() === target);
      if (exact) return exact;
      const byBase = profileFiles.find((f) => baseName(f.name) === baseName(target));
      if (byBase) return byBase;
    }
    const keys = [row.email, row.phone, row.mobile, row.name].filter(Boolean).map((k) => k.trim().toLowerCase());
    return profileFiles.find((f) => keys.includes(baseName(f.name)));
  };

  const matchGalleryFiles = (row: Record<string, string>): File[] => {
    const targets = splitList(row.gallery_filenames || row.gallery).map((t) => t.toLowerCase());
    if (targets.length > 0) {
      return galleryFiles.filter(
        (f) => targets.includes(f.name.toLowerCase()) || targets.some((t) => baseName(t) === baseName(f.name)),
      );
    }
    const prefixes = [row.email, row.phone, row.mobile, baseName(row.profile_pic_filename || row.photo_filename || "")]
      .filter(Boolean)
      .map((p) => p.trim().toLowerCase());
    return galleryFiles.filter((f) => {
      const bn = baseName(f.name);
      return prefixes.some((p) => bn === p || bn.startsWith(`${p}_`) || bn.startsWith(`${p}-`));
    });
  };

  const handleFileSelect = async (file: File) => {
    setErrorMsg(null);
    setResult(null);
    if (file.name.toLowerCase().endsWith(".zip")) {
      setUploading(true);
      setProgress("Uploading ZIP archive…");
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await apiUpload<any>("/admin/bulk-upload", fd, token);
        setResult({ message: res?.message || "ZIP import queued successfully." });
      } catch (err: any) {
        setErrorMsg(err?.message || "ZIP upload failed.");
      } finally {
        setUploading(false);
        setProgress(null);
      }
      return;
    }

    const text = await file.text();
    const parsed = parseCsvText(text);
    if (parsed.length === 0) {
      setErrorMsg("No valid data rows found in CSV. Check headers and formatting.");
      return;
    }
    setCsvName(file.name);
    setCsvRows(parsed);
  };

  const downloadSampleCsv = () => {
    const sample = [
      "name,email,phone,gender,password,dob,religion,community,city,state,mother_tongue,profile_pic_filename,gallery_filenames",
      'Anitha R,anitha@example.com,9876543210,female,Pass@1234,1997-05-14,Hindu,Mudaliar,Chennai,Tamil Nadu,Tamil,anitha.jpg,"anitha_1.jpg|anitha_2.jpg"',
      'Karthik S,karthik@example.com,9876543211,male,Pass@1234,1995-08-22,Hindu,Vellalar,Coimbatore,Tamil Nadu,Tamil,karthik.jpg,"karthik_1.jpg|karthik_2.jpg"',
    ].join("\n");
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bulk-users-sample.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkCreate = async () => {
    if (csvRows.length === 0) return;
    setUploading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const uploadedCache = new Map<File, string>();
      const uploadOne = async (file: File, type: "profile" | "gallery"): Promise<string> => {
        const cached = uploadedCache.get(file);
        if (cached) return cached;
        const fd = new FormData();
        fd.append("image", file);
        fd.append("type", type);
        const res = await apiUpload<{ url: string }>("/admin/upload", fd, token);
        uploadedCache.set(file, res.url);
        return res.url;
      };

      const preparedUsers: Record<string, any>[] = [];
      for (let i = 0; i < csvRows.length; i++) {
        const row = { ...csvRows[i] };
        const pFile = matchProfileFile(row);
        if (pFile) {
          setProgress(`Uploading profile photo (${i + 1}/${csvRows.length}): ${pFile.name}`);
          row.profile_pic = await uploadOne(pFile, "profile");
        }
        const gFiles = matchGalleryFiles(row);
        if (gFiles.length > 0) {
          const urls: string[] = [];
          for (const gf of gFiles) {
            setProgress(`Uploading gallery image for ${row.name || row.email}: ${gf.name}`);
            urls.push(await uploadOne(gf, "gallery"));
          }
          (row as any).gallery = urls;
        }
        preparedUsers.push(row);
      }

      setProgress(`Creating ${preparedUsers.length} users in backend…`);
      const res = await apiRequest<any>("/admin/bulk-upload-users", {
        method: "POST",
        token,
        body: { users: preparedUsers },
      });
      setResult(res);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (err: any) {
      setErrorMsg(err?.message || "Bulk user creation failed.");
    } finally {
      setUploading(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-[#4A000E]">
              <Upload className="h-4 w-4 text-[#740018]" />
              Bulk Upload Members (CSV + Auto-Matched Profile & Gallery Photos)
            </h3>
            <p className="mt-0.5 text-xs text-[#6E564C]">
              Upload a CSV file and select profile/gallery images. Images are matched automatically by filename in{" "}
              <code className="rounded bg-[#FAF3EA] px-1">profile_pic_filename</code> /{" "}
              <code className="rounded bg-[#FAF3EA] px-1">gallery_filenames</code> (or by email/phone) and auto-posted.
            </p>
          </div>
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="rounded-xl border border-[#DECBB8] bg-[#FAF3EA] px-3 py-1.5 font-ui text-xs font-semibold text-[#4A000E] hover:bg-[#F3E5D5]"
          >
            Download Sample CSV
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label className="block rounded-xl border border-dashed border-[#DECBB8] bg-[#FAF3EA]/50 p-3 text-xs">
            <span className="font-semibold text-[#4A000E]">1. CSV File (or ZIP)</span>
            <input
              type="file"
              accept=".csv,.zip"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="mt-2 block w-full text-xs text-[#6E564C]"
            />
            {csvName && <span className="mt-1 block text-[11px] font-medium text-emerald-700">{csvName} ({csvRows.length} rows)</span>}
          </label>

          <label className="block rounded-xl border border-dashed border-[#DECBB8] bg-[#FAF3EA]/50 p-3 text-xs">
            <span className="font-semibold text-[#4A000E]">2. Bulk Profile Photos</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setProfileFiles(Array.from(e.target.files || []))}
              className="mt-2 block w-full text-xs text-[#6E564C]"
            />
            {profileFiles.length > 0 && (
              <span className="mt-1 block text-[11px] font-medium text-emerald-700">{profileFiles.length} profile images selected</span>
            )}
          </label>

          <label className="block rounded-xl border border-dashed border-[#DECBB8] bg-[#FAF3EA]/50 p-3 text-xs">
            <span className="font-semibold text-[#4A000E]">3. Bulk Gallery Photos</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))}
              className="mt-2 block w-full text-xs text-[#6E564C]"
            />
            {galleryFiles.length > 0 && (
              <span className="mt-1 block text-[11px] font-medium text-emerald-700">{galleryFiles.length} gallery images selected</span>
            )}
          </label>
        </div>

        {csvRows.length > 0 && (
          <div className="space-y-3">
            <div className="max-h-56 overflow-auto rounded-xl border border-[#E5D7C6]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF3EA] font-ui text-[11px] text-[#4A000E]">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Email / Phone</th>
                    <th className="px-3 py-2">Matched Profile Photo</th>
                    <th className="px-3 py-2">Matched Gallery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1E6DA]">
                  {csvRows.slice(0, 50).map((row, i) => {
                    const pf = matchProfileFile(row);
                    const gf = matchGalleryFiles(row);
                    return (
                      <tr key={i}>
                        <td className="px-3 py-1.5 text-[#846E65]">{i + 1}</td>
                        <td className="px-3 py-1.5 font-medium text-[#2D090F]">{row.name || `${row.firstname || ""} ${row.lastname || ""}`.trim() || "—"}</td>
                        <td className="px-3 py-1.5 text-[#6E564C]">{row.email} · {row.phone || row.mobile}</td>
                        <td className="px-3 py-1.5">
                          {pf ? (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">{pf.name}</span>
                          ) : (
                            <span className="text-[11px] text-[#846E65]">{row.profile_pic_filename || "No match"}</span>
                          )}
                        </td>
                        <td className="px-3 py-1.5">
                          {gf.length > 0 ? (
                            <span className="rounded-full bg-[#F89F4D]/25 px-2 py-0.5 text-[10px] font-semibold text-[#740018]">
                              {gf.length} matched
                            </span>
                          ) : (
                            <span className="text-[11px] text-[#846E65]">0</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#6E564C]">
                {progress || `Ready to import ${csvRows.length} users`}
              </span>
              <button
                type="button"
                disabled={uploading}
                onClick={handleBulkCreate}
                className="rounded-xl bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5E0013] disabled:opacity-60"
              >
                {uploading ? "Uploading & Creating…" : `Create ${csvRows.length} Users`}
              </button>
            </div>
          </div>
        )}

        {errorMsg && <p className="text-xs font-semibold text-red-600">{errorMsg}</p>}
        {result && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <p className="font-semibold">{result.message}</p>
            {Array.isArray(result.errors) && result.errors.length > 0 && (
              <ul className="mt-1 list-disc pl-4 text-red-700">
                {result.errors.slice(0, 10).map((er, idx) => (
                  <li key={idx}>{er}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── PLATFORM REPORTS TAB ─────────────────────────── */

export function PlatformReportsTab({ token }: { token: string }) {
  const { data: reports, isLoading } = useQuery({
    queryKey: ["admin-reports", token],
    queryFn: () => apiRequest<any>("/admin/reports", { token }),
  });

  const revenueTrend: { month: string; revenue: number; signups: number }[] = Array.isArray(reports?.revenueTrend)
    ? reports.revenueTrend
    : [];
  const planDist: { name: string; value: number; color?: string }[] = Array.isArray(reports?.planDist)
    ? reports.planDist
    : [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#846E65]">Total Revenue</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#4A000E]">
            ₹{Number(reports?.totalRevenue ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#846E65]">Total Members</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#4A000E]">
            {Number(reports?.totalUsers ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#846E65]">Total Leads</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#4A000E]">
            {Number(reports?.totalLeads ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <p className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[#846E65]">Lead Conversion</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#740018]">
            {reports?.conversionRate ?? "0/0"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
            <BarChart3 className="h-4 w-4 text-[#740018]" />
            6-Month Revenue & Signups
          </h3>
          {isLoading ? (
            <p className="mt-3 text-xs text-[#846E65]">Loading report data…</p>
          ) : revenueTrend.length === 0 ? (
            <p className="mt-3 text-xs text-[#846E65]">No trend data available.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5D7C6] font-ui text-[11px] text-[#846E65]">
                  <tr>
                    <th className="py-2">Month</th>
                    <th className="py-2">Revenue</th>
                    <th className="py-2">New Signups</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1E6DA]">
                  {revenueTrend.map((row) => (
                    <tr key={row.month}>
                      <td className="py-2 font-semibold text-[#2D090F]">{row.month}</td>
                      <td className="py-2 text-[#4C2A24]">₹{Number(row.revenue || 0).toLocaleString("en-IN")}</td>
                      <td className="py-2 text-[#740018] font-medium">{row.signups}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
            <ShieldCheck className="h-4 w-4 text-[#740018]" />
            Active Plan Distribution
          </h3>
          {planDist.length === 0 ? (
            <p className="mt-3 text-xs text-[#846E65]">No active plan distribution data.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {planDist.map((p) => (
                <div key={p.name} className="flex items-center justify-between rounded-xl bg-[#FAF3EA] px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-[#2D090F]">{p.name}</span>
                  <span className="rounded-full bg-[#740018]/10 px-2.5 py-0.5 font-semibold text-[#740018]">
                    {p.value} active
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <details className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <summary className="cursor-pointer font-ui text-xs font-semibold text-[#4A000E]">
          View Raw Report JSON
        </summary>
        <pre className="mt-3 max-h-72 overflow-auto rounded-xl bg-[#FAF3EA] p-4 text-xs text-[#3A2B24]">
          {JSON.stringify(reports ?? {}, null, 2)}
        </pre>
      </details>
    </div>
  );
}

/* ─────────────────────────── ENQUIRY & LIVE TRAFFIC TAB ─────────────────────────── */

export function EnquiryAndTrafficTab({ token }: { token: string }) {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["admin-traffic", token],
    queryFn: () => apiRequest<any>("/admin/traffic", { token }),
    refetchInterval: 15000,
  });

  const enquiries: any[] = Array.isArray(data?.enquiries) ? data.enquiries : [];
  const filteredEnquiries = enquiries.filter((e) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [e.name, e.email, e.phone, e.subject, e.message]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      {/* Live Traffic KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="font-ui text-[11px] font-semibold uppercase text-[#846E65]">
              Live Active (5m)
            </span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1 font-heading text-2xl font-bold text-emerald-700">
            {data?.active_now ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="font-ui text-[11px] font-semibold uppercase text-[#846E65]">
              Today&apos;s Page Views
            </span>
            <Globe className="h-4 w-4 text-[#740018]" />
          </div>
          <p className="mt-1 font-heading text-2xl font-bold text-[#4A000E]">
            {data?.today_visits ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="font-ui text-[11px] font-semibold uppercase text-[#846E65]">
              Unique Visitors Today
            </span>
            <UserCog className="h-4 w-4 text-[#740018]" />
          </div>
          <p className="mt-1 font-heading text-2xl font-bold text-[#4A000E]">
            {data?.unique_visitors_today ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="font-ui text-[11px] font-semibold uppercase text-[#846E65]">
              Total Enquiries
            </span>
            <Clock className="h-4 w-4 text-[#F89F4D]" />
          </div>
          <p className="mt-1 font-heading text-2xl font-bold text-[#740018]">
            {enquiries.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Pages */}
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
            <Globe className="h-4 w-4 text-[#740018]" />
            Top Visited Pages
          </h3>
          {isLoading ? (
            <p className="mt-3 text-xs text-[#846E65]">Loading live traffic…</p>
          ) : (data?.top_pages ?? []).length === 0 ? (
            <p className="mt-3 text-xs text-[#846E65]">No traffic recorded yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {(data?.top_pages ?? []).map((p: any) => (
                <div
                  key={p.path}
                  className="flex items-center justify-between rounded-xl bg-[#FAF3EA] px-3.5 py-2 text-xs"
                >
                  <span className="font-mono font-medium text-[#2D090F]">{p.path}</span>
                  <span className="rounded-full bg-[#740018]/10 px-2.5 py-0.5 font-semibold text-[#740018]">
                    {p.hits} hits
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Visitor Stream */}
        <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
            <Activity className="h-4 w-4 text-emerald-600" />
            Live Visitor Stream (Auto-refreshes every 15s)
          </h3>
          <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {(data?.recent_visitors ?? []).length === 0 ? (
              <p className="text-xs text-[#846E65]">Waiting for visitors…</p>
            ) : (
              (data?.recent_visitors ?? []).map((v: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-[#FAF3EA] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono font-semibold text-[#2D090F]">{v.path}</p>
                    <p className="truncate text-[10px] text-[#6E564C]">
                      IP: {v.ip || "—"} · Ref: {v.referrer || "Direct"}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-[#846E65]">
                    {v.timestamp ? new Date(v.timestamp).toLocaleTimeString() : ""}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Enquiry List */}
      <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[#4A000E]">
            <Calendar className="h-4 w-4 text-[#740018]" />
            Contact Enquiries ({filteredEnquiries.length})
          </h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search enquiries…"
            className="rounded-xl border border-[#DECBB8] px-3 py-1.5 text-xs focus:border-[#740018] focus:outline-none"
          />
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5D7C6] bg-[#FAF3EA] font-ui text-[11px] text-[#4A000E]">
              <tr>
                <th className="p-2.5">Name</th>
                <th className="p-2.5">Contact</th>
                <th className="p-2.5">Subject</th>
                <th className="p-2.5">Message</th>
                <th className="p-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E6DA]">
              {filteredEnquiries.map((e: any) => (
                <tr key={e.id}>
                  <td className="p-2.5 font-semibold text-[#2D090F]">{e.name}</td>
                  <td className="p-2.5 text-[#6E564C]">
                    <p>{e.email}</p>
                    <p className="text-[10px]">{e.phone || "—"}</p>
                  </td>
                  <td className="p-2.5 font-medium text-[#740018]">{e.subject}</td>
                  <td className="max-w-xs truncate p-2.5 text-[#4C2A24]" title={e.message}>
                    {e.message}
                  </td>
                  <td className="p-2.5 text-[#846E65]">
                    {e.created_at ? new Date(e.created_at).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
              {filteredEnquiries.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-[#846E65]">
                    No enquiries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── SETTINGS TAB ─────────────────────────── */

export function AdminSettingsTab({ token }: { token: string }) {
  const [siteName, setSiteName] = useState("");
  const [maintenance, setMaintenance] = useState(false);
  const [mailUser, setMailUser] = useState("");
  const [mailPass, setMailPass] = useState("");
  const [mailFromName, setMailFromName] = useState("");
  const [mailNotifyTo, setMailNotifyTo] = useState("");
  const [saved, setSaved] = useState(false);

  const { data } = useQuery({
    queryKey: ["admin-settings", token],
    queryFn: () => apiRequest<any>("/admin/settings", { token }),
  });

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const settings: Record<string, any> = {
      site_name: siteName || data?.site_name || "Diya Matrimony",
      maintenance_mode: maintenance,
    };
    if (mailUser.trim()) settings.mail_username = mailUser.trim();
    if (mailPass.trim()) settings.mail_password = mailPass.trim();
    if (mailFromName.trim()) settings.mail_from_name = mailFromName.trim();
    if (mailNotifyTo.trim()) settings.mail_notify_to = mailNotifyTo.trim();

    await apiRequest("/admin/settings", {
      method: "POST",
      token,
      body: { settings },
    });
    setSaved(true);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <form onSubmit={saveSettings} className="max-w-lg space-y-4 rounded-2xl border border-[#E5D7C6] bg-white p-6">
        <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-[#4A000E]">
          <Settings className="h-4 w-4 text-[#740018]" />
          Site & Mail SMTP Settings
        </h3>
        {saved && <p className="text-xs font-semibold text-green-700">Settings saved!</p>}
        <div>
          <label className="block font-ui text-xs font-semibold text-[#6E564C]">Site Name</label>
          <input
            type="text"
            defaultValue={data?.site_name ?? "Diya Matrimony"}
            onChange={(e) => setSiteName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
          />
        </div>
        <div className="border-t border-[#EAD8C7] pt-3">
          <p className="font-ui text-xs font-bold text-[#4A000E]">
            Plan Request Email (Gmail SMTP)
          </p>
          <p className="mt-0.5 text-[11px] text-[#846E65]">
            Used to send plan activation request emails to your team.
          </p>
          <div className="mt-2.5 space-y-2.5">
            <input
              type="email"
              autoComplete="off"
              defaultValue={data?.mail_username ?? ""}
              onChange={(e) => setMailUser(e.target.value)}
              placeholder="SMTP From Email (leave blank to use .env noreply)"
              className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
            />
            <input
              type="password"
              autoComplete="new-password"
              onChange={(e) => setMailPass(e.target.value)}
              placeholder={data?.mail_password_masked ? "•••••••• (leave blank to keep)" : "SMTP Password (optional)"}
              className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
            />
            <input
              type="text"
              defaultValue={data?.mail_from_name ?? "Diya Matrimony"}
              onChange={(e) => setMailFromName(e.target.value)}
              placeholder="Sender Name (e.g. Diya Matrimony)"
              className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
            />
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4C2A24]">
                Notification Receiver Email (Plan Requests)
              </label>
              <input
                type="email"
                defaultValue={data?.mail_notify_to ?? ""}
                onChange={(e) => setMailNotifyTo(e.target.value)}
                placeholder="Admin Gmail to receive plan requests"
                className="w-full rounded-xl border border-[#DECBB8] px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-[#2D090F]">
          <input
            type="checkbox"
            defaultChecked={Boolean(data?.maintenance_mode)}
            onChange={(e) => setMaintenance(e.target.checked)}
            className="accent-[#740018]"
          />
          Enable Maintenance Mode
        </label>
        <button
          type="submit"
          className="rounded-full bg-[#740018] px-6 py-2 font-ui text-xs font-semibold text-white"
        >
          Save Settings
        </button>
      </form>

      <ChangePasswordCard
        token={token}
        title="My Account Password"
        subtitle="Change your own admin, manager, or staff login password securely."
      />
    </div>
  );
}
