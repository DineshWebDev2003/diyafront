import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/contact", { method: "POST", body: { name, email, message } });
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />
      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <h1 className="font-heading text-3xl font-bold text-[#F6DFC4]">Contact Us</h1>
        <p className="mt-2 text-xs text-[#F5EBDD]/80 sm:text-sm">
          We are here to assist you on your journey
        </p>
      </section>
      <div className="mx-auto grid max-w-4xl gap-8 px-4 py-12 sm:grid-cols-2">
        <div className="space-y-4 rounded-3xl border border-[#EAD8C7] bg-[#FDF9F4] p-6">
          <h2 className="font-heading text-xl font-bold text-[#4A000E]">Reach Out</h2>
          <p className="flex items-center gap-2.5 text-sm text-[#4A3730]">
            <MapPin className="h-4 w-4 text-[#740018]" />
            12, Anna Salai, Chennai, Tamil Nadu
          </p>
          <p className="flex items-center gap-2.5 text-sm text-[#4A3730]">
            <Phone className="h-4 w-4 text-[#740018]" />
            +91 98765 43210
          </p>
          <p className="flex items-center gap-2.5 text-sm text-[#4A3730]">
            <Mail className="h-4 w-4 text-[#740018]" />
            support@diyamatrimony.com
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3 rounded-3xl border border-[#EAD8C7] bg-[#FDF9F4] p-6">
          {sent && (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
              Message sent! We will get back to you shortly.
            </p>
          )}
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="w-full rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5 text-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5 text-sm"
          />
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Your Message"
            className="w-full rounded-xl border border-[#DECBB8] bg-white px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#740018] py-2.5 font-ui text-sm font-semibold text-white"
          >
            <Send className="h-4 w-4" />
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
