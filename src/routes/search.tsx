import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Search, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, resolveMedia } from "@/lib/api";

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function SearchPage() {
  const navigate = useNavigate();
  const [gender, setGender] = useState("");
  const [religion, setReligion] = useState("");
  const [community, setCommunity] = useState("");
  const [city, setCity] = useState("");
  const [education, setEducation] = useState("");
  const [motherTongue, setMotherTongue] = useState("");
  const [ageMin, setAgeMin] = useState("18");
  const [ageMax, setAgeMax] = useState("40");

  const { data: religions = [] } = useQuery({
    queryKey: ["ref-religions"],
    queryFn: () => apiGet<{ name: string }[]>("/reference/religions"),
  });
  const { data: cities = [] } = useQuery({
    queryKey: ["ref-cities"],
    queryFn: () => apiGet<{ name: string }[]>("/reference/cities"),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["adv-search", gender, religion, community, city, education, motherTongue, ageMin, ageMax],
    queryFn: () =>
      apiGet<{ data: any[] }>("/members/browse", {
        gender: gender || undefined,
        religion: religion || undefined,
        community: community || undefined,
        city: city || undefined,
        education: education || undefined,
        mother_tongue: motherTongue || undefined,
        age_min: ageMin || undefined,
        age_max: ageMax || undefined,
        per_page: 24,
      }),
  });

  const members = data?.data ?? [];

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#3B000B_0%,#4A000E_45%,#2E0008_100%)] text-[#F5EBDD]">
      <Navbar />

      <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-24 sm:px-6 lg:px-10">
        <div className="text-center">
          <h1 className="font-heading text-3xl font-bold text-[#F6DFC4]">
            Advanced Partner Search
          </h1>
          <p className="mt-1 text-xs text-[#F5EBDD]/80 sm:text-sm">
            Filter by community, education, mother tongue, age, and city
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-[#E5C9A8]/45 bg-[#FAF3EA] p-4 text-[#202020] shadow-xl sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="">Any Gender</option>
              <option value="female">Bride</option>
              <option value="male">Groom</option>
            </select>
            <select
              value={religion}
              onChange={(e) => setReligion(e.target.value)}
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="">Any Religion</option>
              {religions.map((r) => (
                <option key={r.name} value={r.name}>{r.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={community}
              onChange={(e) => setCommunity(e.target.value)}
              placeholder="Caste / Community"
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="">Any City</option>
              {cities.map((c) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="Education (e.g. B.Tech)"
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={motherTongue}
              onChange={(e) => setMotherTongue(e.target.value)}
              placeholder="Mother Tongue"
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="number"
              value={ageMin}
              onChange={(e) => setAgeMin(e.target.value)}
              placeholder="Min Age"
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="number"
              value={ageMax}
              onChange={(e) => setAgeMax(e.target.value)}
              placeholder="Max Age"
              className="rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-[#FAF3EA]/15" />
              ))}
            </div>
          ) : members.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF3EA] p-8 text-center text-[#4A000E]">
              <Search className="mx-auto h-8 w-8 text-[#A47133]" />
              <p className="mt-2 font-heading text-lg font-bold">No profiles found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {members.map((m: any) => (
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
                      Verified
                    </span>
                    {m.premium && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#F89F4D] px-2 py-0.5 text-[10px] font-bold text-[#2D090F]">
                        <Sparkles className="h-2.5 w-2.5" />
                        Premium
                      </span>
                    )}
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
          )}
        </div>
      </div>
    </div>
  );
}
