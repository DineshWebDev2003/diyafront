import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, resolveMedia } from "@/lib/api";

export const Route = createFileRoute("/recently-joined")({
  component: RecentlyJoinedPage,
});

function RecentlyJoinedPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["members-recent"],
    queryFn: () => apiGet<{ data?: any[] } | any[]>("/members/recently-joined"),
  });

  const members = Array.isArray(data) ? data : (data?.data ?? []);

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#3B000B_0%,#4A000E_45%,#2E0008_100%)] text-[#F5EBDD]">
      <Navbar />
      <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-24 sm:px-6 lg:px-10">
        <div className="text-center">
          <Sparkles className="mx-auto h-9 w-9 text-[#F89F4D]" />
          <h1 className="mt-2 font-heading text-3xl font-bold text-[#F6DFC4]">
            Recently Joined
          </h1>
          <p className="mt-1 text-xs text-[#F5EBDD]/80 sm:text-sm">
            Newest verified members on Diya Matrimony
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-[#FAF3EA]/15" />
              ))
            : members.map((m: any) => (
                <div
                  key={m.userId || m.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    navigate({ to: "/profiles/$id", params: { id: String(m.userId || m.id) } })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate({ to: "/profiles/$id", params: { id: String(m.userId || m.id) } });
                    }
                  }}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-[#FAF3EA] p-2.5 text-[#2D090F] shadow-lg transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/4.2] overflow-hidden rounded-xl bg-[#EFE2CF]">
                    <img
                      src={resolveMedia(m.photo) || (m.gender === "male" ? "/avatar-male.png" : "/avatar-female.png")}
                      alt={m.name}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAF3EA]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#4A000E]">
                      <Check className="h-2.5 w-2.5 text-[#A47133]" />
                      New
                    </span>
                  </div>
                  <div className="px-2 pb-2 pt-3 text-center">
                    <h2 className="font-heading text-base font-bold text-[#4A000E]">
                      {m.name}{m.age ? `, ${m.age}` : ""}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-[#6E564C]">
                      {[m.profession || m.education, m.city].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}
