import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet } from "@/lib/api";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
});

function TermsPage() {
  const { data } = useQuery({
    queryKey: ["page-terms"],
    queryFn: () => apiGet<{ title?: string; body?: string }>("/pages/terms"),
    retry: false,
  });

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />
      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <h1 className="font-heading text-3xl font-bold text-[#F6DFC4]">
          {data?.title || "Terms of Use"}
        </h1>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div
          className="prose prose-sm max-w-none rounded-3xl border border-[#EAD8C7] bg-[#FDF9F4] p-6 sm:p-8"
          dangerouslySetInnerHTML={{
            __html:
              data?.body ||
              "<p>By using Diya Matrimony, you agree to provide accurate profile details and maintain respectful conduct with all members.</p>",
          }}
        />
      </div>
    </div>
  );
}
