import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, HelpCircle, Lock, MessageSquareLock, Receipt, Send, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiGet, apiRequest } from "@/lib/api";

export const Route = createFileRoute("/help")({
  component: HelpPage,
});

type FaqItem = { id: number; question: string; answer: string };

const PLATFORM_GUIDES: FaqItem[] = [
  {
    id: -1,
    question: "How do Membership Plans & Activation work?",
    answer:
      "We do not use an automated online payment gateway. Sign in to your account, open Plans (/pricing) or Dashboard → Plans, select your desired plan, optionally enter your mobile number, and click Send Request. Our staff receives your request via email and activates your plan directly.",
  },
  {
    id: -2,
    question: "What is your Refund Policy? (No Refund Policy)",
    answer:
      "All membership plans, profile credits, contact view packs, and upgrades on Diya Matrimony are strictly non-refundable once activated. Please review plan details before requesting activation.",
  },
  {
    id: -3,
    question: "Who can view my Phone Number & Email?",
    answer:
      "Your password is encrypted in our backend and your contact details are hidden from all members by default. Other users must send a Contact View Request, and your phone/email will only be visible if you accept their request.",
  },
  {
    id: -4,
    question: "How does Chat safety work? (1-Message Lock)",
    answer:
      "To prevent spam, a member can send only 1 initial message. Chat stays locked until the opposite user replies — full conversation unlocks only after a reply is received.",
  },
  {
    id: -5,
    question: "How can I Block or Report a member?",
    answer:
      "You can block any user to stop all interaction, or report a profile using your Dashboard → Support tab (with Priority, Optional Screenshot, and Profile ID) so our moderation team can take action.",
  },
  {
    id: -6,
    question: "How do I reset a forgotten password?",
    answer:
      "Go to Login → Forgot Password (/forgot-password), enter your registered Gmail/email to receive a 6-digit OTP, and set your new password.",
  },
];

function HelpPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(-1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data: faqsData } = useQuery({
    queryKey: ["help-faqs"],
    queryFn: () => apiGet<FaqItem[] | { data: FaqItem[] }>("/faqs"),
  });

  const dbFaqs = Array.isArray(faqsData) ? faqsData : (faqsData?.data ?? []);
  const faqs = [...PLATFORM_GUIDES, ...dbFaqs];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrMsg(null);
    setSent(false);
    try {
      await apiRequest("/contact", {
        method: "POST",
        body: {
          name,
          email,
          phone: phone.trim() || undefined,
          subject: subject.trim() || "Help & Support Enquiry",
          message,
        },
      });
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      setErrMsg(err?.message || "Could not send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />

      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <div className="mx-auto max-w-[800px] px-4">
          <HelpCircle className="mx-auto h-10 w-10 text-[#F89F4D]" />
          <h1 className="mt-3 font-heading text-3xl font-bold text-[#F6DFC4] sm:text-4xl">
            Help &amp; Support
          </h1>
          <p className="mt-2 font-body text-sm text-[#F5EBDD]/80">
            Platform guides, privacy &amp; no-refund policy, and direct support
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[900px] space-y-8 px-4 py-12 sm:px-6">
        {/* Quick Policy Highlights */}
        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            to="/privacy"
            className="rounded-2xl border border-[#E5D7C6] bg-white p-4 transition-colors hover:border-[#740018]"
          >
            <Lock className="h-5 w-5 text-[#740018]" />
            <h2 className="mt-2 font-heading text-sm font-bold text-[#4A000E]">
              Contact Approval Privacy
            </h2>
            <p className="mt-1 text-xs text-[#6E564C]">
              Phone &amp; email stay hidden until you accept a Contact View Request.
            </p>
          </Link>
          <Link
            to="/privacy"
            className="rounded-2xl border border-[#E5D7C6] bg-white p-4 transition-colors hover:border-[#740018]"
          >
            <MessageSquareLock className="h-5 w-5 text-[#740018]" />
            <h2 className="mt-2 font-heading text-sm font-bold text-[#4A000E]">
              1-Message Chat Lock
            </h2>
            <p className="mt-1 text-xs text-[#6E564C]">
              Full chat unlocks only when the opposite user replies. Block &amp; Report included.
            </p>
          </Link>
          <Link
            to="/refund"
            className="rounded-2xl border border-[#E5D7C6] bg-white p-4 transition-colors hover:border-[#740018]"
          >
            <Receipt className="h-5 w-5 text-[#740018]" />
            <h2 className="mt-2 font-heading text-sm font-bold text-[#4A000E]">
              Strict No Refund Policy
            </h2>
            <p className="mt-1 text-xs text-[#6E564C]">
              All activated plans &amp; credits are final and non-refundable.
            </p>
          </Link>
        </div>

        {/* FAQ Accordion */}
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-bold text-[#4A000E]">
              Still Need Help? Send an Enquiry
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6E564C]">
              <ShieldCheck className="h-4 w-4 text-[#740018]" />
              Logged-in users can also raise tickets in Dashboard → Support
            </span>
          </div>
          {sent && (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
              Enquiry received! Our support team will reply soon.
            </p>
          )}
          {errMsg && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {errMsg}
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
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile Number (Optional)"
              className="rounded-xl border border-[#DECBB8] px-3.5 py-2.5 text-sm focus:border-[#F89F4D] focus:outline-none"
            />
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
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
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-[#740018] px-7 py-2.5 font-ui text-sm font-semibold text-white hover:bg-[#5C0013] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Sending…" : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
