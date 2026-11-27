import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle, ChevronDown, Heart, Mail, MapPin, Phone, Send, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, apiRequest } from "@/lib/api";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

type FaqItem = { id: number; question: string; answer: string };

function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const { data: pageData } = useQuery({
    queryKey: ["page-about"],
    queryFn: () => apiGet<{ title?: string; body?: string }>("/pages/about"),
    retry: false,
  });

  const { data: faqsData } = useQuery({
    queryKey: ["public-faqs"],
    queryFn: () => apiGet<FaqItem[] | { data: FaqItem[] }>("/faqs"),
  });

  const faqs = Array.isArray(faqsData) ? faqsData : (faqsData?.data ?? []);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setErr(null);
    try {
      await apiRequest("/contact", {
        method: "POST",
        body: { name, email, message },
      });
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (error: any) {
      setErr(error.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />

      {/* Header */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
        />
        <div className="relative z-10 mx-auto max-w-[900px] px-4">
          <h1 className="font-heading text-3xl font-bold text-[#F6DFC4] sm:text-4xl">
            {pageData?.title || "About Diya Matrimony"}
          </h1>
          <p className="mt-3 font-body text-sm text-[#F5EBDD]/80 sm:text-base">
            Tradition, trust, and verified matchmaking for lifelong bonds.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1000px] space-y-12 px-4 py-12 sm:px-6">
        {/* Story / CMS Body */}
        <section className="rounded-3xl border border-[#E5D7C6] bg-white p-6 shadow-xs sm:p-8">
          {pageData?.body ? (
            <div
              className="prose prose-sm max-w-none font-body text-[#3A2B24]"
              dangerouslySetInnerHTML={{ __html: pageData.body }}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="flex flex-col items-center text-center">
                <CheckCircle className="h-8 w-8 text-[#740018]" />
                <h2 className="mt-3 font-heading text-lg font-bold">Verified Profiles</h2>
                <p className="mt-1 text-xs text-[#6E564C]">
                  Every member profile undergoes thorough verification for your peace of mind.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <ShieldCheck className="h-8 w-8 text-[#740018]" />
                <h2 className="mt-3 font-heading text-lg font-bold">Privacy First</h2>
                <p className="mt-1 text-xs text-[#6E564C]">
                  Full control over who sees your photos, contact number, and personal details.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <Heart className="h-8 w-8 text-[#740018]" />
                <h2 className="mt-3 font-heading text-lg font-bold">Meaningful Matches</h2>
                <p className="mt-1 text-xs text-[#6E564C]">
                  Smart partner preferences combining family values and modern compatibility.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* FAQs */}
        {faqs.length > 0 && (
          <section>
            <h2 className="text-center font-heading text-2xl font-bold text-[#4A000E]">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 space-y-3">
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
          </section>
        )}

        {/* Contact Form */}
        <section className="grid gap-6 rounded-3xl border border-[#E5D7C6] bg-white p-6 shadow-xs sm:grid-cols-2 sm:p-8">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#4A000E]">Get in Touch</h2>
            <p className="mt-2 font-body text-xs text-[#6E564C] sm:text-sm">
              Have questions about memberships or profile verification? Reach out to our team.
            </p>
            <div className="mt-6 space-y-3 text-xs text-[#3A2B24] sm:text-sm">
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#740018]" />
                12, Anna Salai, Chennai, Tamil Nadu 600002
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#740018]" />
                +91 98765 43210
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#740018]" />
                support@diyamatrimony.com
              </p>
            </div>
          </div>

          <form onSubmit={handleContact} className="space-y-3">
            {sent && (
              <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                Thank you! Your message has been sent.
              </p>
            )}
            {err && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {err}
              </p>
            )}
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full rounded-xl border border-[#DECBB8] px-3.5 py-2.5 text-sm focus:border-[#F89F4D] focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full rounded-xl border border-[#DECBB8] px-3.5 py-2.5 text-sm focus:border-[#F89F4D] focus:outline-none"
            />
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="w-full rounded-xl border border-[#DECBB8] px-3.5 py-2.5 text-sm focus:border-[#F89F4D] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#740018] py-2.5 font-ui text-sm font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending…" : "Send Message"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
