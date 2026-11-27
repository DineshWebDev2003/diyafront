import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, HelpCircle, Send } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, apiRequest } from "@/lib/api";

export const Route = createFileRoute("/help")({
  component: HelpPage,
});

type FaqItem = { id: number; question: string; answer: string };

function HelpPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const { data: faqsData } = useQuery({
    queryKey: ["help-faqs"],
    queryFn: () => apiGet<FaqItem[] | { data: FaqItem[] }>("/faqs"),
  });

  const faqs = Array.isArray(faqsData) ? faqsData : (faqsData?.data ?? []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/contact", {
      method: "POST",
      body: { name, email, message },
    });
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />

      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <div className="mx-auto max-w-[800px] px-4">
          <HelpCircle className="mx-auto h-10 w-10 text-[#F89F4D]" />
          <h1 className="mt-3 font-heading text-3xl font-bold text-[#F6DFC4] sm:text-4xl">
            Help & Support
          </h1>
          <p className="mt-2 font-body text-sm text-[#F5EBDD]/80">
            Find answers to common questions or contact our support team
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[900px] space-y-10 px-4 py-12 sm:px-6">
        <div className="space-y-3">
          {faqs.map((f) => {
            const open = openFaq === f.id;
            return (
              <div
                key={f.id}
                className="rounded-2xl border border-[#E5D7C6] bg-white px-5 py-4"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : f.id)}
                  className="flex w-full items-center justify-between gap-4 text-left font-heading text-sm font-bold text-[#4A000E] sm:text-base"
                >
                  <span>{f.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 font-body text-xs leading-relaxed text-[#4A3730] sm:text-sm">
                    {f.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-3xl border border-[#E5D7C6] bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 className="font-heading text-xl font-bold text-[#4A000E]">
            Still Need Help? Send a Message
          </h2>
          {sent && (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
              Message received! Our support team will reply soon.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="rounded-xl border border-[#DECBB8] px-3.5 py-2.5 text-sm focus:border-[#F89F4D] focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="rounded-xl border border-[#DECBB8] px-3.5 py-2.5 text-sm focus:border-[#F89F4D] focus:outline-none"
            />
          </div>
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your question…"
            className="w-full rounded-xl border border-[#DECBB8] px-3.5 py-2.5 text-sm focus:border-[#F89F4D] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#740018] px-7 py-2.5 font-ui text-sm font-semibold text-white hover:bg-[#5C0013]"
          >
            <Send className="h-4 w-4" />
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
