import { useEffect, useRef } from "react";

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => void;
  disabled?: boolean;
}

/**
 * Renders Google's official "Sign in with Google" button using Google Identity
 * Services (GSI). The GIS script is loaded in index.html.
 */
export function GoogleSignInButton({ onCredential, disabled = false }: GoogleSignInButtonProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;

  useEffect(() => {
    if (!CLIENT_ID) return;
    const clientId = CLIENT_ID;
    let cancelled = false;

    const render = () => {
      if (cancelled) return false;
      const gsi = window.google?.accounts?.id;
      const target = buttonRef.current;
      if (!gsi || !target) return false;

      gsi.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) callbackRef.current(response.credential);
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      const availableWidth = wrapperRef.current?.clientWidth ?? 320;
      const width = Math.max(220, Math.min(400, Math.floor(availableWidth)));

      gsi.renderButton(target, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "signin_with",
        shape: "pill",
        logo_alignment: "left",
        width,
      });
      return true;
    };

    let poll: ReturnType<typeof setInterval> | undefined;
    if (!render()) {
      poll = setInterval(() => {
        if (render() && poll) clearInterval(poll);
      }, 250);
    }

    const handleResize = () => {
      if (window.google?.accounts?.id) render();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      if (poll) clearInterval(poll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  if (!CLIENT_ID) return null;

  return (
    <div ref={wrapperRef} className="flex w-full justify-center">
      <div
        ref={buttonRef}
        className={disabled ? "pointer-events-none opacity-60" : undefined}
        aria-disabled={disabled}
      />
    </div>
  );
}
