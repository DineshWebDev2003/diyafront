import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, UserRound, X } from "lucide-react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/profiles", label: "Profiles" },
  { to: "/#pricing", label: "Pricing" },
  { to: "/about", label: "About" },
  { to: "/success-stories", label: "Success Stories" },
  { to: "/help", label: "Help" },
];

export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src="/brand-mark.webp"
      alt="Diya Matrimony"
      className={`object-contain ${className || "h-12 w-auto"}`}
    />
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isLoggedIn =
    typeof window !== "undefined" &&
    Boolean(localStorage.getItem("auth_token") || localStorage.getItem("admin_token"));
  const role = typeof window !== "undefined" ? localStorage.getItem("auth_role") : null;
  const dashboardTo =
    role === "staff"
      ? "/staff"
      : role === "admin" ||
          role === "manager" ||
          (typeof window !== "undefined" && Boolean(localStorage.getItem("admin_token")))
        ? "/admin"
        : "/dashboard";

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:h-24 lg:px-10">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Diya Matrimony"
            className="h-14 w-auto object-contain sm:h-16 lg:h-20"
          />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-semibold text-cream sm:text-xl lg:text-[27px]">
              Diya Matrimony
            </span>
            <span className="mt-1.5 font-ui text-[7px] font-medium tracking-[0.3em] text-gold sm:text-[8px]">
              MATCH · CONNECT · MARRY
            </span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
          {NAV.map((n) => {
            const active = path === n.to;
            return (
              <Link
                key={n.to}
                to={n.to as never}
                className={`relative font-body text-[15px] font-medium transition-colors ${
                  active
                    ? "text-white"
                    : "text-cream hover:text-gold"
                }`}
              >
                {n.label}
                {active && (
                  <span className="absolute -bottom-2.5 left-0 h-0.5 w-full rounded-full bg-gold" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isLoggedIn ? (
            <Link
              to={dashboardTo}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-ui text-sm font-semibold text-[#202020] transition-colors hover:bg-gold/90"
            >
              <UserRound className="h-4 w-4" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border border-gold px-5 py-2.5 font-ui text-sm font-medium text-cream transition-colors hover:border-gold hover:text-gold"
              >
                <UserRound className="h-4 w-4" />
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-ui text-sm font-semibold text-[#202020] transition-colors hover:bg-gold/90"
              >
                Register Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="p-2 text-cream lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
        >
          {open ? (
            <X className="h-7 w-7" />
          ) : (
            <Menu className="h-7 w-7" strokeWidth={2.5} />
          )}
        </button>
      </div>

      {/* Mobile sidebar drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
              aria-hidden="true"
            />

            {/* Slide-in sidebar */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed bottom-0 right-0 top-0 flex w-[280px] max-w-[82vw] flex-col border-l border-gold/25 bg-[linear-gradient(180deg,#4A000E_0%,#6A0016_60%,#3D000B_100%)] shadow-2xl"
              aria-label="Mobile navigation"
            >
              {/* Sidebar header */}
              <div className="flex items-center justify-between border-b border-gold/20 px-5 py-4">
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <img
                    src="/logo.png"
                    alt="Diya Matrimony"
                    className="h-10 w-auto object-contain"
                  />
                  <span className="font-heading text-base font-semibold text-cream">
                    Diya Matrimony
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-cream/80 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Close menu"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Nav links */}
              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5">
                {NAV.map((n) => {
                  const active = path === n.to;
                  return (
                    <Link
                      key={n.to}
                      to={n.to as never}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-3 font-body text-[15px] font-medium transition-colors ${
                        active
                          ? "bg-gold/15 text-white"
                          : "text-cream/90 hover:bg-gold/10 hover:text-gold"
                      }`}
                    >
                      <span>{n.label}</span>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                    </Link>
                  );
                })}
              </nav>

              {/* Auth actions */}
              <div className="flex flex-col gap-2.5 border-t border-gold/20 p-5">
                {isLoggedIn ? (
                  <Link
                    to={dashboardTo}
                    onClick={() => setOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 font-ui text-sm font-semibold text-[#202020] shadow-md transition-colors hover:bg-gold/90"
                  >
                    <UserRound className="h-4 w-4" />
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/80 px-5 py-2.5 font-ui text-sm font-medium text-cream transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold"
                    >
                      <UserRound className="h-4 w-4" />
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setOpen(false)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 font-ui text-sm font-semibold text-[#202020] shadow-md transition-colors hover:bg-gold/90"
                    >
                      Register Free
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
