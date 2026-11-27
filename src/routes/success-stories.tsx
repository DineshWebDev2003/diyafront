import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Heart, Star } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, resolveMedia } from "@/lib/api";

export const Route = createFileRoute("/success-stories")({
  component: SuccessStoriesPage,
});

type Story = {
  id: number;
  couple_name?: string;
  title?: string;
  story?: string;
  quote?: string;
  city?: string;
  image?: string | null;
  wedding_date?: string | null;
};

function SuccessStoriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["public-success-stories"],
    queryFn: () => apiGet<Story[] | { data: Story[] }>("/success-stories"),
  });

  const stories = Array.isArray(data) ? data : (data?.data ?? []);

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#3B000B_0%,#4A000E_55%,#340009_100%)] text-[#F5EBDD]">
      <Navbar />

      <section className="relative overflow-hidden pb-10 pt-28 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
        />
        <div className="relative z-10 mx-auto max-w-[900px] px-4">
          <h1 className="font-heading text-3xl font-bold text-[#F6DFC4] sm:text-4xl">
            Success Stories
          </h1>
          <p className="mt-2 font-body text-sm text-[#F5EBDD]/80">
            Real couples who found their forever match on Diya Matrimony
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1160px] px-4 pb-16 sm:px-6 lg:px-10">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-[#FAF3EA]/15" />
            ))}
          </div>
        ) : stories.length === 0 ? (
          <div className="rounded-3xl border border-[#E5C9A8]/40 bg-[#FAF3EA] p-10 text-center text-[#2D090F]">
            <Heart className="mx-auto h-10 w-10 text-[#740018]" />
            <h2 className="mt-3 font-heading text-xl font-bold">
              Thousands of Happy Marriages
            </h2>
            <p className="mt-1 text-sm text-[#6E564C]">
              Start your journey today and write your own forever story.
            </p>
            <Link
              to="/register"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#740018] px-7 py-2.5 font-ui text-sm font-semibold text-white"
            >
              Register Free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <article
                key={s.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl bg-[#FAF3EA] p-5 text-[#2D090F] shadow-xl"
              >
                <div>
                  {s.image && (
                    <img
                      src={resolveMedia(s.image)}
                      alt={s.couple_name || s.title || "Couple"}
                      className="mb-4 h-48 w-full rounded-xl object-cover object-top"
                    />
                  )}
                  <div className="flex gap-0.5 text-[#F89F4D]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 font-body text-sm leading-relaxed text-[#3A2B24]">
                    “{s.story || s.quote}”
                  </p>
                </div>

                <div className="mt-4 border-t border-[#E5D7C6] pt-3">
                  <h2 className="font-heading text-base font-bold text-[#740018]">
                    {s.couple_name || s.title}
                  </h2>
                  {s.city && (
                    <p className="font-body text-xs text-[#6E564C]">{s.city}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
