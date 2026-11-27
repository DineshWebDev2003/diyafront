import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Briefcase, MapPin, RotateCcw } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, resolveMedia } from "@/lib/api";

type BrowseSearch = {
  gender?: string;
  age_min?: string;
  age_max?: string;
  religion?: string;
  city?: string;
};

type Member = {
  userId: number;
  id: string;
  name: string;
  gender?: string;
  age?: number | null;
  city?: string | null;
  profession?: string | null;
  religion?: string | null;
  photo?: string | null;
};

type BrowseResponse = {
  data: Member[];
  meta: { current_page: number; last_page: number; total: number };
};

export const Route = createFileRoute("/browse")({
  validateSearch: (search: Record<string, unknown>): BrowseSearch => search as BrowseSearch,
  component: BrowsePage,
});

function BrowsePage() {
  const search = Route.useSearch();
  const [page, setPage] = useState(1);
  const searchKey = JSON.stringify(search);

  useEffect(() => {
    setPage(1);
  }, [searchKey]);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["browse", searchKey, page],
    queryFn: () =>
      apiGet<BrowseResponse>("/members/browse", {
        ...search,
        page,
        per_page: 12,
      }),
    placeholderData: (prev) => prev,
  });

  const chips = [
    search.gender === "female" ? "Brides" : search.gender === "male" ? "Grooms" : null,
    search.age_min && search.age_max ? `Age ${search.age_min} – ${search.age_max}` : null,
    search.religion ?? null,
    search.city ?? null,
  ].filter(Boolean) as string[];

  return (
    <div className="min-h-screen bg-[#FAF3EA]">
      <Navbar />

      {/* Header band */}
      <div className="bg-[linear-gradient(90deg,#4A000E_0%,#740018_100%)] pb-10 pt-24 sm:pb-12 sm:pt-28">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-ui text-[13px] font-medium text-[#F5EBDD]/80 transition-colors hover:text-[#F89F4D]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="mt-3 font-heading text-2xl font-bold text-[#F5EBDD] sm:text-3xl">
            Browse <span className="text-[#F89F4D]">Profiles</span>
          </h1>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-[#F89F4D]/50 bg-[#F89F4D]/10 px-3 py-1 font-ui text-[12px] font-medium text-[#F89F4D]"
                >
                  {c}
                </span>
              ))}
              <Link
                to="/browse"
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-ui text-[12px] text-[#F5EBDD]/70 hover:text-[#F5EBDD]"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6">
        {isLoading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-3xl border border-[#E9DACB] bg-white"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-[#E9DACB] bg-white p-10 text-center">
            <p className="font-body text-sm text-[#846E65]">
              Could not load profiles. Is the backend running?
            </p>
            <button
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#740018] px-6 py-2.5 font-ui text-sm font-semibold text-white hover:bg-[#5C0013]"
            >
              <RotateCcw className="h-4 w-4" />
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && data && data.data.length === 0 && (
          <div className="rounded-3xl border border-[#E9DACB] bg-white p-10 text-center">
            <p className="font-heading text-lg font-bold text-[#740018]">
              No profiles match your search
            </p>
            <p className="mt-2 font-body text-sm text-[#846E65]">Try widening your filters.</p>
            <Link
              to="/browse"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F89F4D] px-6 py-2.5 font-ui text-sm font-semibold text-[#202020]"
            >
              Clear filters
            </Link>
          </div>
        )}

        {!isLoading && !error && data && data.data.length > 0 && (
          <>
            <p className="mb-5 font-body text-sm text-[#846E65]">
              {data.meta.total} profile{data.meta.total === 1 ? "" : "s"} found
              {isFetching ? " · updating…" : ""}
            </p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.data.map((m) => (
                <div
                  key={m.userId}
                  className="group overflow-hidden rounded-3xl border border-[#E9DACB] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-64 overflow-hidden bg-[#F5EBDD]">
                    <img
                      src={
                        m.photo
                          ? resolveMedia(m.photo)
                          : `/avatar-${m.gender === "female" ? "female" : "male"}.png`
                      }
                      alt={m.name}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallback) return;
                        img.dataset.fallback = "1";
                        img.src = `/avatar-${m.gender === "female" ? "female" : "male"}.png`;
                      }}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#4A000E]/85 px-2.5 py-1 font-ui text-[10px] font-semibold text-white backdrop-blur-sm">
                      <BadgeCheck className="h-3 w-3 text-[#F89F4D]" />
                      Verified
                    </span>
                    <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 font-ui text-[10px] font-bold text-[#740018]">
                      {m.id}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-heading text-lg font-bold text-[#202020]">{m.name}</h3>
                      <span className="font-ui text-sm font-semibold text-[#740018]">
                        {m.age ? `${m.age} yrs` : ""}
                      </span>
                    </div>

                    <div className="mt-1.5 space-y-1 font-body text-[13px] text-[#846E65]">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F89F4D]" />
                        {m.city || "—"}
                        {m.religion ? ` · ${m.religion}` : ""}
                      </p>
                      {m.profession && (
                        <p className="flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#F89F4D]" />
                          {m.profession}
                        </p>
                      )}
                    </div>

                    <Link
                      to="/login"
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#740018_0%,#4A000E_100%)] py-2.5 font-ui text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      Login to Connect
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {data.meta.last_page > 1 && (
              <div className="mt-10 flex items-center justify-center gap-4">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#740018] px-5 py-2.5 font-ui text-sm font-semibold text-[#740018] transition-colors hover:bg-[#740018] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Prev
                </button>
                <span className="font-ui text-sm font-medium text-[#846E65]">
                  Page {data.meta.current_page} of {data.meta.last_page}
                </span>
                <button
                  disabled={page >= data.meta.last_page}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#740018] px-5 py-2.5 font-ui text-sm font-semibold text-[#740018] transition-colors hover:bg-[#740018] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
