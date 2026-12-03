import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cookie } from "lucide-react";

const COOKIE_KEY = "diya_cookies_accepted";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const accepted =
      localStorage.getItem(COOKIE_KEY) === "true" ||
      document.cookie.split(";").some((c) => c.trim().startsWith(`${COOKIE_KEY}=true`));
    if (!accepted) {
      setVisible(true);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem(COOKIE_KEY, "true");
    document.cookie = `${COOKIE_KEY}=true; path=/; max-age=31536000; SameSite=Lax`;
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border border-[#D4A36A]/60 bg-[#3B000B]/95 px-4 py-3.5 text-[#F5EBDD] shadow-2xl backdrop-blur-md sm:px-6"
    >
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-[#F89F4D]" />
          <p className="font-body text-xs leading-relaxed text-[#F5EBDD]/90 sm:text-sm">
            We use cookies to keep your session secure, remember your preferences, and improve your
            experience.{" "}
            <Link to="/privacy" className="font-semibold text-[#F89F4D] underline hover:opacity-85">
              Privacy Policy
            </Link>
          </p>
        </div>
        <button
          type="button"
          onClick={acceptCookies}
          className="shrink-0 rounded-full bg-[#F89F4D] px-5 py-2 font-ui text-xs font-bold text-[#2D090F] shadow-md transition-colors hover:bg-[#E5A952]"
        >
          Accept Cookies
        </button>
      </div>
    </div>
  );
}
