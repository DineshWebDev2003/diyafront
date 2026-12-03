import { createFileRoute, Link } from "@tanstack/react-router";
import { Receipt } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export const Route = createFileRoute("/refund")({
  component: RefundPage,
});

function RefundPage() {
  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <Navbar />
      <section className="bg-[linear-gradient(180deg,#4A000E_0%,#5C0012_100%)] pb-12 pt-28 text-center text-[#F5EBDD]">
        <h1 className="font-heading text-3xl font-bold text-[#F6DFC4]">
          No Refund Policy
        </h1>
      </section>
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
        <div className="rounded-3xl border border-[#EAD8C7] bg-[#FDF9F4] p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-[#4A000E]">
            <Receipt className="h-5 w-5 text-[#740018]" />
            Strict No Refund Policy
          </h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-[#4C2A24]">
            All membership plans, profile credits, contact view packs, and premium upgrades on
            Diya Matrimony are <strong>final and strictly non-refundable</strong> once activated or
            credited to your account.
          </p>
          <p className="mt-2 font-body text-sm leading-relaxed text-[#4C2A24]">
            Unused credits or remaining days on a subscription cannot be refunded, transferred, or
            exchanged for cash. For any billing questions, please reach out via{" "}
            <Link to="/help" className="font-semibold text-[#740018] underline">
              Help &amp; Support
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
