import { createFileRoute, Link } from "@tanstack/react-router";
import { Ban, HeartHandshake, Lock, MessageSquareLock, Receipt, Shield, ShieldCheck, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />
      <section className="relative z-10 bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <h1 className="font-heading text-3xl font-bold text-[#F6DFC4]">
          Privacy, Safety &amp; No-Refund Policy
        </h1>
        <p className="mt-2 font-body text-xs text-[#F5EBDD]/80 sm:text-sm">
          How Diya Matrimony protects your password, contact details, chats, and community safety
        </p>
      </section>

      <div className="relative">
        {/* Spread Sharp Faded Background Icons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden text-[#740018]"
        >
          <Lock className="absolute left-[4%] top-10 h-16 w-16 -rotate-12 opacity-[0.07]" strokeWidth={1.6} />
          <ShieldCheck className="absolute right-[6%] top-14 h-20 w-20 rotate-12 opacity-[0.07]" strokeWidth={1.5} />
          <MessageSquareLock className="absolute left-[8%] top-[34%] h-14 w-14 rotate-6 opacity-[0.06]" strokeWidth={1.6} />
          <Sparkles className="absolute right-[10%] top-[36%] h-12 w-12 -rotate-12 text-[#A47133] opacity-[0.11]" strokeWidth={1.6} />
          <Ban className="absolute left-[5%] top-[62%] h-16 w-16 -rotate-6 opacity-[0.06]" strokeWidth={1.5} />
          <HeartHandshake className="absolute right-[5%] top-[60%] h-20 w-20 rotate-6 opacity-[0.07]" strokeWidth={1.5} />
          <Receipt className="absolute bottom-10 left-[12%] h-14 w-14 rotate-12 text-[#A47133] opacity-[0.09]" strokeWidth={1.6} />
          <Shield className="absolute bottom-8 right-[12%] h-16 w-16 -rotate-12 opacity-[0.07]" strokeWidth={1.5} />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl space-y-5 px-4 py-10">
        <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#4A000E]">
            <Lock className="h-5 w-5 text-[#740018]" />
            1. Password &amp; Contact Info Protection (Approval Required)
          </h2>
          <p className="mt-2 font-body text-sm leading-relaxed text-[#4C2A24]">
            Your password is encrypted/hashed securely on our backend. Other members{" "}
            <strong>cannot view your phone number or email</strong> on your profile — they can
            only send a <strong>Contact View Request</strong>. Your contact info will{" "}
            <strong>never be shared unless you accept</strong> their request.
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#4A000E]">
            <MessageSquareLock className="h-5 w-5 text-[#740018]" />
            2. Chat Safety (One Message Lock Until Reply)
          </h2>
          <p className="mt-2 font-body text-sm leading-relaxed text-[#4C2A24]">
            A member can send <strong>only 1 initial message</strong> to start a conversation.
            The chat remains <strong>locked</strong> until the opposite user replies — full chat
            unlocks to continue only after a reply is received.
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#4A000E]">
            <Ban className="h-5 w-5 text-[#740018]" />
            3. Block &amp; Report User Options
          </h2>
          <p className="mt-2 font-body text-sm leading-relaxed text-[#4C2A24]">
            If you feel uncomfortable with any member, you have both a <strong>Block</strong>{" "}
            option (to stop all contact and hide your profile from them) and a{" "}
            <strong>Report</strong> option (via Support Ticket with their Profile ID) so our team
            can review and take action.
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-5 shadow-xs">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#4A000E]">
            <Receipt className="h-5 w-5 text-[#740018]" />
            4. Strict No Refund Policy
          </h2>
          <p className="mt-2 font-body text-sm leading-relaxed text-[#4C2A24]">
            All membership plans, profile credits, contact view packages, and upgrades on Diya
            Matrimony are <strong>strictly non-refundable</strong> once activated. See our{" "}
            <Link to="/refund" className="font-semibold text-[#740018] underline">
              No Refund Policy
            </Link>{" "}
            for details.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[#EAD8C7] bg-white p-4 text-xs text-[#6E564C]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#740018]" />
          <span>
            Need help or want to report a profile? Visit{" "}
            <Link to="/help" className="font-semibold text-[#740018] underline">
              Help &amp; Support
            </Link>{" "}
            or submit a ticket from your Dashboard.
          </span>
        </div>
      </div>
      </div>
    </div>
  );
}
