import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Check,
  GraduationCap,
  Heart,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { apiGet, apiRequest, resolveMedia } from "@/lib/api";

type Member = {
  userId: number;
  id: string;
  name: string;
  gender?: string;
  age?: number | null;
  city?: string | null;
  state?: string | null;
  profession?: string | null;
  education?: string | null;
  religion?: string | null;
  community?: string | null;
  mother_tongue?: string | null;
  height?: string | null;
  bio?: string | null;
  photo?: string | null;
  is_premium?: boolean;
};

type BrowseResponse = {
  data: Member[];
  meta: { current_page: number; last_page: number; total: number };
};

const AGE_RANGES = [
  { label: "All Ages", min: "", max: "" },
  { label: "18 - 25", min: "18", max: "25" },
  { label: "22 - 30", min: "22", max: "30" },
  { label: "26 - 35", min: "26", max: "35" },
  { label: "30 - 40", min: "30", max: "40" },
  { label: "40 +", min: "40", max: "70" },
];

export const Route = createFileRoute("/profiles/")({
  component: ProfilesPage,
});

function ProfilesPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  const [matchTab, setMatchTab] = useState<"new" | "recommended" | "all">("all");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [gender, setGender] = useState("");
  const [ageIdx, setAgeIdx] = useState(0);
  const [religion, setReligion] = useState("");
  const [city, setCity] = useState("");
  const [premiumOnly, setPremiumOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [savedIds, setSavedIds] = useState<Record<number, boolean>>({});

  const selectedAge = AGE_RANGES[ageIdx] ?? AGE_RANGES[0];

  const { data: religions = [] } = useQuery({
    queryKey: ["ref-religions"],
    queryFn: () => apiGet<{ name: string }[]>("/reference/religions"),
    staleTime: 1000 * 60 * 10,
  });

  const { data: cities = [] } = useQuery({
    queryKey: ["ref-cities"],
    queryFn: () => apiGet<{ name: string }[]>("/reference/cities"),
    staleTime: 1000 * 60 * 10,
  });

  const { data: savedData } = useQuery({
    queryKey: ["saved-profiles", token],
    queryFn: () => apiRequest<{ data?: Member[] }>("/saved", { token: token! }),
    enabled: Boolean(token),
  });

  const isSaved = (id: number) => {
    if (id in savedIds) return savedIds[id];
    return Boolean(savedData?.data?.some((s) => s.userId === id));
  };

  const toggleBookmark = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    e.preventDefault();
    if (!token) {
      navigate({ to: "/login" });
      return;
    }
    const currentlySaved = isSaved(id);
    setSavedIds((prev) => ({ ...prev, [id]: !currentlySaved }));
    try {
      if (currentlySaved) {
        await apiRequest(`/saved/${id}`, { method: "DELETE", token });
      } else {
        await apiRequest("/saved", { method: "POST", token, body: { saved_user_id: id } });
      }
      qc.invalidateQueries({ queryKey: ["saved-profiles"] });
    } catch {
      setSavedIds((prev) => ({ ...prev, [id]: currentlySaved }));
    }
  };

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["profiles", matchTab, gender, ageIdx, religion, city, premiumOnly, page, token],
    queryFn: async () => {
      if (matchTab === "recommended" && token) {
        const res = await apiRequest<any>("/members/recommended", { token });
        const list: Member[] = Array.isArray(res) ? res : (res?.data ?? []);
        return {
          data: list,
          meta: { current_page: 1, last_page: 1, total: list.length },
        } as BrowseResponse;
      }
      return apiGet<BrowseResponse>("/members/browse", {
        gender: gender || undefined,
        age_min: selectedAge.min || undefined,
        age_max: selectedAge.max || undefined,
        religion: religion || undefined,
        city: city || undefined,
        premium: premiumOnly ? 1 : undefined,
        sort: matchTab === "new" ? "newest" : undefined,
        page,
        per_page: 12,
      });
    },
    placeholderData: (prev) => prev,
  });

  const { data: detailData, isLoading: detailLoading } = useQuery({
    queryKey: ["member-detail", selectedId],
    queryFn: () => apiGet<{ data: Member }>(`/members/${selectedId}`),
    enabled: selectedId !== null,
  });

  const resetFilters = () => {
    setGender("");
    setAgeIdx(0);
    setReligion("");
    setCity("");
    setPremiumOnly(false);
    setPage(1);
  };

  const hasFilters = Boolean(gender || ageIdx !== 0 || religion || city || premiumOnly);
  const activeDetail = detailData?.data;

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#3B000B_0%,#4A000E_45%,#2E0008_100%)] text-[#F5EBDD]">
      <Navbar />

      {/* Header + Filter Bar */}
      <section className="relative overflow-hidden pb-8 pt-24 sm:pb-10 sm:pt-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
        />

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <span className="flex items-center gap-1.5">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#D6A46A] sm:w-20" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
              </span>
              <h1 className="font-heading text-2xl font-semibold text-[#F6DFC4] sm:text-3xl lg:text-4xl">
                Explore Profiles
              </h1>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D6A46A]" />
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#D6A46A] sm:w-20" />
              </span>
            </div>
            <p className="mt-2 font-body text-xs text-[#F5EBDD]/80 sm:text-sm">
              Discover verified brides and grooms tailored to your preferences
            </p>
          </div>

          {/* 3 Match Tabs + Search Filter Trigger Button */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5C9A8]/35 bg-[#FAF3EA] p-2.5 text-[#202020] shadow-[0_12px_32px_rgba(0,0,0,0.35)] sm:mt-8 sm:p-3">
            <div className="flex flex-1 flex-wrap items-center gap-1.5">
              {[
                { key: "new" as const, label: "New Matches" },
                { key: "recommended" as const, label: "Recommended" },
                { key: "all" as const, label: "All" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setMatchTab(t.key);
                    setPage(1);
                  }}
                  className={`rounded-xl px-3.5 py-2 font-ui text-xs font-semibold transition-colors sm:px-4 ${
                    matchTab === t.key
                      ? "bg-[#740018] text-white shadow-xs"
                      : "text-[#5C2D16] hover:bg-[#EFE2CF]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#DECBB8] bg-white px-3 py-2 font-ui text-xs font-semibold text-[#740018] hover:bg-[#FAF3EA]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFilterModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F89F4D] px-4 py-2 font-ui text-xs font-bold text-[#2D090F] shadow-xs transition-colors hover:bg-[#E5A952]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Search & Filter
                {hasFilters && <span className="h-2 w-2 rounded-full bg-[#740018]" />}
              </button>
            </div>
          </div>

          {/* Search & Filter Popup Modal */}
          {showFilterModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
              <div className="w-full max-w-lg rounded-2xl border border-[#E5C9A8]/60 bg-[#FAF3EA] p-5 text-[#202020] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#DECBB8] pb-3">
                  <h2 className="font-heading text-lg font-bold text-[#4A000E]">
                    Search & Filter Profiles
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowFilterModal(false)}
                    className="rounded-lg p-1 text-[#6E564C] hover:bg-[#EFE2CF]"
                    aria-label="Close filters"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
                      Looking For
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => {
                        setGender(e.target.value);
                        setPage(1);
                      }}
                      className="w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 font-ui text-xs font-medium text-[#202020] focus:border-[#F89F4D] focus:outline-none"
                    >
                      <option value="">All Profiles</option>
                      <option value="female">Bride</option>
                      <option value="male">Groom</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
                      Age Range
                    </label>
                    <select
                      value={ageIdx}
                      onChange={(e) => {
                        setAgeIdx(Number(e.target.value));
                        setPage(1);
                      }}
                      className="w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 font-ui text-xs font-medium text-[#202020] focus:border-[#F89F4D] focus:outline-none"
                    >
                      {AGE_RANGES.map((r, idx) => (
                        <option key={r.label} value={idx}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
                      Religion
                    </label>
                    <select
                      value={religion}
                      onChange={(e) => {
                        setReligion(e.target.value);
                        setPage(1);
                      }}
                      className="w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 font-ui text-xs font-medium text-[#202020] focus:border-[#F89F4D] focus:outline-none"
                    >
                      <option value="">All Religions</option>
                      {religions.map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-ui text-[11px] font-semibold text-[#6E564C]">
                      City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setPage(1);
                      }}
                      className="w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 font-ui text-xs font-medium text-[#202020] focus:border-[#F89F4D] focus:outline-none"
                    >
                      <option value="">All Cities</option>
                      {cities.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPremiumOnly((v) => !v);
                        setPage(1);
                      }}
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 font-ui text-xs font-semibold transition-colors ${
                        premiumOnly
                          ? "border-[#F89F4D] bg-[#F89F4D] text-[#2D090F]"
                          : "border-[#DECBB8] bg-white text-[#4A000E] hover:border-[#F89F4D]"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Premium Members Only
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetFilters();
                      setShowFilterModal(false);
                    }}
                    className="rounded-xl border border-[#DECBB8] bg-white px-4 py-2 font-ui text-xs font-semibold text-[#6E564C]"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFilterModal(false)}
                    className="rounded-xl bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Profiles Grid */}
      <section className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6 lg:px-10 lg:pb-16">
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl bg-[#FAF3EA]/15"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-[#E5C9A8]/35 bg-[#FAF3EA] p-8 text-center text-[#202020]">
            <p className="font-body text-sm text-[#6E564C]">
              Could not load profiles from the backend API.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#740018] px-6 py-2.5 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && data && data.data.length === 0 && (
          <div className="rounded-2xl border border-[#E5C9A8]/35 bg-[#FAF3EA] p-10 text-center text-[#202020]">
            <p className="font-heading text-lg font-bold text-[#4A000E]">
              No matching profiles found
            </p>
            <p className="mt-1.5 font-body text-xs text-[#6E564C] sm:text-sm">
              Try adjusting your filters to see more matches.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#E5A952] px-6 py-2.5 font-ui text-xs font-semibold text-[#2D090F] hover:bg-[#F89F4D]"
            >
              Clear Filters
            </button>
          </div>
        )}

        {!isLoading && !error && data && data.data.length > 0 && (
          <>
            <div className="mb-4 flex items-center justify-between text-xs text-[#F5EBDD]/75 sm:text-sm">
              <span>
                Showing <strong className="text-[#F89F4D]">{data.data.length}</strong> of{" "}
                <strong className="text-[#F89F4D]">{data.meta.total}</strong> profiles
                {isFetching ? " · updating…" : ""}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
              {data.data.map((m) => {
                const imgSrc =
                  resolveMedia(m.photo) ||
                  (m.gender === "male" ? "/avatar-male.png" : "/avatar-female.png");

                const bookmarked = isSaved(m.userId);

                return (
                  <div
                    key={m.userId}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate({ to: "/profiles/$id", params: { id: String(m.userId) } })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate({ to: "/profiles/$id", params: { id: String(m.userId) } });
                      }
                    }}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-[#FAF3EA] p-2.5 text-[#202020] shadow-[0_14px_38px_rgba(0,0,0,0.38)] transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[4/4.2] overflow-hidden rounded-xl bg-[#EFE2CF]">
                      <img
                        src={imgSrc}
                        alt={m.name}
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAF3EA]/90 px-2.5 py-0.5 font-ui text-[10px] font-semibold text-[#4A000E] shadow-xs backdrop-blur-xs">
                        <Check className="h-2.5 w-2.5 text-[#A47133]" />
                        Verified
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleBookmark(e, m.userId)}
                        aria-label={bookmarked ? "Remove bookmark" : "Bookmark profile"}
                        className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-colors ${
                          bookmarked
                            ? "bg-[#740018] text-[#F89F4D]"
                            : "bg-[#FAF3EA]/90 text-[#4A000E] hover:bg-white"
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} />
                      </button>
                      {m.is_premium && (
                        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#F89F4D] px-2 py-0.5 font-ui text-[10px] font-bold text-[#2D090F]">
                          <Sparkles className="h-2.5 w-2.5" />
                          Premium
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between px-2 pb-2 pt-3 text-center">
                      <div>
                        <h2 className="font-heading text-base font-bold text-[#4A000E] sm:text-[17px]">
                          {m.name}
                          {m.age ? `, ${m.age}` : ""}
                        </h2>
                        <p className="mt-0.5 font-ui text-[11px] font-semibold tracking-wide text-[#A47133]">
                          ID: {m.id || `#${m.userId}`}
                        </p>
                        <p className="mt-0.5 truncate font-body text-xs text-[#6E564C]">
                          {[m.profession, m.city].filter(Boolean).join(", ") ||
                            m.religion ||
                            "Verified Member"}
                        </p>
                        {(m.religion || m.community) && (
                          <p className="mt-0.5 truncate font-ui text-[11px] font-medium text-[#740018]">
                            {[m.religion, m.community].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {data.meta.last_page > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C9A8]/45 px-4 py-2 font-ui text-xs font-semibold text-[#F6DFC4] transition-colors hover:border-[#F89F4D] hover:text-[#F89F4D] disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <span className="font-ui text-xs text-[#F5EBDD]/80">
                  Page {data.meta.current_page} of {data.meta.last_page}
                </span>
                <button
                  type="button"
                  disabled={page >= data.meta.last_page}
                  onClick={() => setPage((p) => Math.min(data.meta.last_page, p + 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C9A8]/45 px-4 py-2 font-ui text-xs font-semibold text-[#F6DFC4] transition-colors hover:border-[#F89F4D] hover:text-[#F89F4D] disabled:opacity-40"
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Profile Detail Modal */}
      {selectedId !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E5C9A8] bg-[#FAF3EA] p-5 text-[#202020] shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close profile"
              className="absolute right-4 top-4 rounded-full bg-white/80 p-1.5 text-[#4A000E] hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            {detailLoading || !activeDetail ? (
              <div className="space-y-3 py-10 text-center">
                <div className="mx-auto h-48 w-44 animate-pulse rounded-2xl bg-[#EFE2CF]" />
                <p className="font-body text-xs text-[#6E564C]">Loading profile details…</p>
              </div>
            ) : (
              <div>
                <div className="flex flex-col items-center text-center">
                  <img
                    src={
                      resolveMedia(activeDetail.photo) ||
                      (activeDetail.gender === "male"
                        ? "/avatar-male.png"
                        : "/avatar-female.png")
                    }
                    alt={activeDetail.name}
                    className="h-44 w-40 rounded-2xl object-cover object-top shadow-md"
                  />
                  <h3 className="mt-4 font-heading text-2xl font-bold text-[#4A000E]">
                    {activeDetail.name}
                    {activeDetail.age ? `, ${activeDetail.age}` : ""}
                  </h3>
                  <p className="mt-0.5 font-ui text-xs font-medium text-[#A47133]">
                    {activeDetail.id}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E5D7C6] bg-white/80 p-4 text-xs sm:grid-cols-2 sm:text-[13px]">
                  {activeDetail.profession && (
                    <div className="flex items-center gap-2 text-[#3A2B24]">
                      <Briefcase className="h-4 w-4 shrink-0 text-[#A47133]" />
                      <span>{activeDetail.profession}</span>
                    </div>
                  )}
                  {activeDetail.education && (
                    <div className="flex items-center gap-2 text-[#3A2B24]">
                      <GraduationCap className="h-4 w-4 shrink-0 text-[#A47133]" />
                      <span>{activeDetail.education}</span>
                    </div>
                  )}
                  {(activeDetail.city || activeDetail.state) && (
                    <div className="flex items-center gap-2 text-[#3A2B24]">
                      <MapPin className="h-4 w-4 shrink-0 text-[#A47133]" />
                      <span>
                        {[activeDetail.city, activeDetail.state].filter(Boolean).join(", ")}
                      </span>
                    </div>
                  )}
                  {activeDetail.religion && (
                    <div className="flex items-center gap-2 text-[#3A2B24]">
                      <Heart className="h-4 w-4 shrink-0 text-[#A47133]" />
                      <span>
                        {[activeDetail.religion, activeDetail.community]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                  )}
                </div>

                {activeDetail.bio && (
                  <p className="mt-4 font-body text-xs leading-relaxed text-[#4A3730] sm:text-[13px]">
                    {activeDetail.bio}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <Link
                    to="/register"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#740018] py-2.5 font-ui text-xs font-semibold text-white hover:bg-[#5C0013] sm:text-sm"
                  >
                    Connect Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="rounded-full border border-[#D4A36A] px-5 py-2.5 font-ui text-xs font-semibold text-[#5C2D16] hover:bg-[#EFE2CF] sm:text-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <MobileBottomNav activeTab="members" />
    </div>
  );
}
