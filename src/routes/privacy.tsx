import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet } from "@/lib/api";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  const { data } = useQuery({
    queryKey: ["page-privacy"],
    queryFn: () => apiGet<{ title?: string; body?: string }>("/pages/privacy-policy"),
    retry: false,
  });

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />
      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <h1 className="font-heading text-3xl font-bold text-[#F6DFC4]">
          {data?.title || "Privacy Policy"}
        </h1>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div
          className="prose prose-sm max-w-none rounded-3xl border border-[#EAD8C7] bg-[#FDF9F4] p-6 sm:p-8"
          dangerouslySetInnerHTML={{
            __html:
              data?.body ||
              "<p>Your privacy is our priority. Profile photos and contact information are shared only according to your privacy settings.</p>",
          }}
        />
      </div>
    </div>
  );
}
