import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet } from "@/lib/api";

export const Route = createFileRoute("/faq")({
  component: FaqPage,
});

function FaqPage() {
  const [open, setOpen] = useState<number | null>(null);
  const { data } = useQuery({
    queryKey: ["faqs"],
    queryFn: () => apiGet<any[] | { data: any[] }>("/faqs"),
  });
  const faqs = Array.isArray(data) ? data : (data?.data ?? []);

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />
      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <HelpCircle className="mx-auto h-9 w-9 text-[#F89F4D]" />
        <h1 className="mt-2 font-heading text-3xl font-bold text-[#F6DFC4]">
          Frequently Asked Questions
        </h1>
      </section>
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-12">
        {faqs.map((f: any) => (
          <div key={f.id} className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] px-5 py-4">
            <button
              type="button"
              onClick={() => setOpen(open === f.id ? null : f.id)}
              className="flex w-full items-center justify-between text-left font-heading text-sm font-bold text-[#4A000E] sm:text-base"
            >
              <span>{f.question}</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${open === f.id ? "rotate-180" : ""}`} />
            </button>
            {open === f.id && (
              <p className="mt-2 font-body text-xs leading-relaxed text-[#4A3730] sm:text-sm">
                {f.answer}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
