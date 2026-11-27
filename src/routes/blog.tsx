import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, BookOpen, Calendar } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, resolveMedia } from "@/lib/api";

export const Route = createFileRoute("/blog")({
  component: BlogPage,
});

type BlogPost = {
  id: number;
  slug: string;
  title: string;
  excerpt?: string;
  content?: string;
  body?: string;
  image?: string | null;
  created_at?: string;
};

function BlogPage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const { data: listData, isLoading } = useQuery({
    queryKey: ["public-blog"],
    queryFn: () => apiGet<BlogPost[] | { data: BlogPost[] }>("/blog"),
  });

  const { data: postData } = useQuery({
    queryKey: ["public-blog-post", selectedSlug],
    queryFn: () => apiGet<BlogPost | { data: BlogPost }>(`/blog/${selectedSlug}`),
    enabled: selectedSlug !== null,
  });

  const posts = Array.isArray(listData) ? listData : (listData?.data ?? []);
  const activePost = postData && "data" in postData ? postData.data : postData;

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />

      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <div className="mx-auto max-w-[900px] px-4">
          <BookOpen className="mx-auto h-9 w-9 text-[#F89F4D]" />
          <h1 className="mt-3 font-heading text-3xl font-bold text-[#F6DFC4] sm:text-4xl">
            Wedding & Relationship Journal
          </h1>
          <p className="mt-2 font-body text-sm text-[#F5EBDD]/80">
            Stories, advice, and traditions from Diya Matrimony
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6">
        {selectedSlug && activePost ? (
          <article className="rounded-3xl border border-[#E5D7C6] bg-white p-6 shadow-xs sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedSlug(null)}
              className="inline-flex items-center gap-1.5 font-ui text-xs font-semibold text-[#740018] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to all articles
            </button>
            <h2 className="mt-4 font-heading text-2xl font-bold text-[#4A000E] sm:text-3xl">
              {activePost.title}
            </h2>
            {activePost.image && (
              <img
                src={resolveMedia(activePost.image)}
                alt={activePost.title}
                className="mt-5 max-h-80 w-full rounded-2xl object-cover"
              />
            )}
            <div
              className="prose prose-sm mt-6 max-w-none font-body text-[#3A2B24]"
              dangerouslySetInnerHTML={{
                __html: activePost.content || activePost.body || activePost.excerpt || "",
              }}
            />
          </article>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-[#EAD8C7]" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-3xl border border-[#E5D7C6] bg-white p-10 text-center">
            <p className="font-heading text-lg font-bold text-[#4A000E]">
              No blog articles published yet
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5D7C6] bg-white p-4 shadow-xs"
              >
                <div>
                  {p.image && (
                    <img
                      src={resolveMedia(p.image)}
                      alt={p.title}
                      className="mb-3 h-44 w-full rounded-xl object-cover"
                    />
                  )}
                  <h2 className="font-heading text-lg font-bold text-[#4A000E]">{p.title}</h2>
                  {p.excerpt && (
                    <p className="mt-1.5 line-clamp-3 font-body text-xs text-[#6E564C]">
                      {p.excerpt}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#F2E6D9] pt-3">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#846E65]">
                    <Calendar className="h-3.5 w-3.5" />
                    {p.created_at ? new Date(p.created_at).toLocaleDateString() : "Recent"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(p.slug)}
                    className="font-ui text-xs font-semibold text-[#740018] hover:underline"
                  >
                    Read More
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
