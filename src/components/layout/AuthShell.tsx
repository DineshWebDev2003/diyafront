import type { ReactNode } from "react";
import { Smartphone } from "lucide-react";
import { LogoMark, Navbar } from "@/components/layout/Navbar";

interface AuthShellProps {
  children: ReactNode;
}

/**
 * Shared responsive shell for auth pages (Login & Register).
 * Mobile/small screens show a centered couple hero overlapping a frosted cream card;
 * desktop (`lg:`) shows the split left-couple / right-card layout.
 */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#3E000C_0%,#6A0016_45%,#4A000E_100%)] lg:overflow-hidden lg:bg-[linear-gradient(180deg,#4A000E_0%,#740018_45%,#8B001D_100%)]">
      {/* BG art */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-80 lg:opacity-100"
        style={{ backgroundImage: "url('/hero-bg.svg')" }}
      />

      {/* Low-opacity spread motif (/1000329516.png) across background */}
      <img
        aria-hidden
        src="/1000329516.png"
        alt=""
        className="pointer-events-none absolute -left-12 top-16 z-[1] h-48 w-48 select-none object-contain opacity-[0.08] sm:h-64 sm:w-64 lg:left-[4%] lg:top-20 lg:h-72 lg:w-72"
      />
      <img
        aria-hidden
        src="/1000329516.png"
        alt=""
        className="pointer-events-none absolute -right-14 top-[36%] z-[1] h-52 w-52 rotate-12 select-none object-contain opacity-[0.07] sm:h-64 sm:w-64 lg:right-[6%] lg:top-[18%] lg:h-80 lg:w-80"
      />
      <img
        aria-hidden
        src="/1000329516.png"
        alt=""
        className="pointer-events-none absolute -left-10 bottom-8 z-[1] h-44 w-44 -rotate-12 select-none object-contain opacity-[0.08] sm:h-56 sm:w-56 lg:bottom-6 lg:left-[38%] lg:h-64 lg:w-64"
      />

      {/* Subtle temple silhouettes on mobile */}
      <img
        aria-hidden
        src="/gopuram.png"
        alt=""
        className="pointer-events-none absolute left-[-8%] top-44 z-[2] h-36 w-auto opacity-20 mix-blend-luminosity lg:hidden"
      />
      <img
        aria-hidden
        src="/gopuram.png"
        alt=""
        className="pointer-events-none absolute right-[-8%] top-48 z-[2] h-32 w-auto opacity-20 mix-blend-luminosity lg:hidden"
      />

      {/* Gold disc - desktop */}
      <img
        aria-hidden
        src="/gold-disc.svg"
        alt=""
        className="pointer-events-none absolute left-[6%] top-36 z-[4] hidden h-[36vw] max-h-[540px] w-[36vw] max-w-[540px] lg:block"
      />

      {/* Couple image — desktop left */}
      <div className="pointer-events-none absolute left-[-2%] top-28 z-[5] hidden h-[94%] w-[54%] overflow-hidden lg:block">
        <img
          src="/couple.png"
          alt="Happy South Indian Wedding Couple"
          className="h-full w-full select-none object-cover object-top"
        />
      </div>

      {/* Navbar */}
      <Navbar />

      {/* Main layout */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1440px] flex-col items-center justify-start px-4 pb-8 pt-14 sm:px-6 sm:pt-16 lg:flex-row lg:items-center lg:justify-end lg:px-10 lg:pb-20 lg:pt-28">
        {/* Mobile / Small Screen Hero Couple */}
        <div className="relative flex w-full max-w-md flex-col items-center lg:hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute top-4 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(248,159,77,0.35)_0%,rgba(248,159,77,0)_70%)] blur-xl sm:h-64 sm:w-64"
          />
          <img
            aria-hidden
            src="/gold-disc.svg"
            alt=""
            className="pointer-events-none absolute top-2 z-[1] h-56 w-56 opacity-40 sm:h-64 sm:w-64"
          />
          <div
            className="relative z-[2] [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)]"
          >
            <div
              className="[mask-image:linear-gradient(to_right,transparent_0%,black_14%,black_86%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_14%,black_86%,transparent_100%)]"
            >
              <img
                src="/couple.png"
                alt="Happy South Indian Wedding Couple"
                className="h-[230px] w-auto select-none object-cover object-top drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] sm:h-[280px]"
              />
            </div>
          </div>
        </div>

        {/* Form card */}
        <div className="relative z-10 -mt-9 w-full max-w-[390px] rounded-[24px] border border-[#F2DFC8]/75 bg-[linear-gradient(180deg,rgba(255,248,240,0.92)_0%,rgba(246,232,215,0.96)_100%)] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.52)] backdrop-blur-md sm:-mt-12 sm:max-w-md sm:rounded-[28px] sm:p-7 lg:mt-0 lg:border-[#E9DACB]/60 lg:bg-[#FAF3EA] lg:p-8 lg:shadow-[0_24px_80px_rgba(0,0,0,0.45)] lg:backdrop-blur-none">
          {/* Brand (desktop only; mobile already shows Navbar logo above) */}
          <div className="mb-5 hidden flex-col items-center lg:flex">
            <LogoMark className="h-10 w-auto" />
            <span className="mt-1.5 font-heading text-xl font-semibold text-[#740018]">
              Diya Matrimony
            </span>
            <span className="mt-1 font-ui text-[7px] font-medium tracking-[0.3em] text-[#F89F4D]">
              MATCH · CONNECT · MARRY
            </span>
          </div>

          {children}
        </div>

        {/* Mobile bottom script tagline */}
        <p className="mt-5 text-center font-heading text-[15px] italic leading-snug text-[#F5C17B] sm:text-base lg:hidden">
          Every love story begins with a first step.
          <br />
          Find your forever...
        </p>
      </div>

      {/* Desktop script taglines */}
      <p className="pointer-events-none absolute bottom-5 left-6 z-10 hidden font-heading text-lg italic text-[#F89F4D] lg:block">
        Every love story begins with a first step.
      </p>
      <p className="pointer-events-none absolute bottom-5 right-8 z-10 hidden font-heading text-lg italic text-[#F89F4D]/90 lg:block">
        Find your forever...
      </p>
    </div>
  );
}

/**
 * Shared OR divider + OTP / Google secondary auth buttons.
 */
export function AuthSecondaryActions({ otpLabel }: { otpLabel: string }) {
  return (
    <>
      <div className="my-3.5 flex items-center gap-3 sm:my-4">
        <span className="h-px flex-1 bg-[#D8C7B8] lg:bg-[#E5D9CC]" />
        <span className="font-ui text-[11px] font-medium text-[#7A6655] sm:text-xs lg:text-[#846E65]">
          OR
        </span>
        <span className="h-px flex-1 bg-[#D8C7B8] lg:bg-[#E5D9CC]" />
      </div>

      {/* Compact inline on mobile, pills on sm+ */}
      <div className="flex items-center justify-center gap-2 sm:hidden">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-ui text-[12.5px] font-medium text-[#3A2B24] transition-colors hover:bg-white/50"
        >
          <Smartphone className="h-3.5 w-3.5 text-[#C97A16]" />
          {otpLabel}
        </button>
        <span className="font-body text-xs text-[#846E65]">or</span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-ui text-[12.5px] font-medium text-[#3A2B24] transition-colors hover:bg-white/50"
        >
          <GoogleIcon className="h-4 w-4" />
          Continue with Google
        </button>
      </div>

      <div className="hidden gap-3 sm:flex">
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#E5D9CC] bg-white py-2.5 font-ui text-[13px] font-medium text-[#202020] transition-colors hover:border-[#F89F4D]"
        >
          <Smartphone className="h-4 w-4 text-[#740018]" />
          {otpLabel}
        </button>
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#E5D9CC] bg-white py-2.5 font-ui text-[13px] font-medium text-[#202020] transition-colors hover:border-[#F89F4D]"
        >
          <GoogleIcon className="h-4 w-4" />
          Continue with Google
        </button>
      </div>
    </>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}
