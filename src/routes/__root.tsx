import { QueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Link,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { API_BASE } from "@/lib/api";
import { CookieConsent } from "@/components/layout/CookieConsent";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, maximum-scale=1, interactive-widget=resizes-content, viewport-fit=cover",
      },
      { name: "theme-color", content: "#740018" },
      { title: "Diya Matrimony — Find Your Perfect Match" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (typeof window === "undefined") return;
    let sid = sessionStorage.getItem("diya_sid");
    if (!sid) {
      sid = `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem("diya_sid", sid);
    }
    fetch(`${API_BASE}/track-visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        session_id: sid,
        referrer: document.referrer || "",
      }),
    }).catch(() => {});
  }, [pathname]);

  return (
    <>
      <HeadContent />
      <Outlet />
      <CookieConsent />
    </>
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="max-w-md text-center">
        <h1 className="font-heading text-7xl text-maroon">404</h1>
        <h2 className="mt-4 font-ui text-xl font-semibold text-charcoal">
          Page not found
        </h2>
        <p className="mt-2 font-body text-sm text-charcoal/70">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-maroon px-6 py-2.5 font-ui text-sm font-semibold text-cream transition-colors hover:bg-maroon/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="max-w-md text-center">
        <h1 className="font-ui text-xl font-semibold text-charcoal">
          This page didn't load
        </h1>
        <p className="mt-2 font-body text-sm text-charcoal/70">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-maroon px-6 py-2.5 font-ui text-sm font-semibold text-cream transition-colors hover:bg-maroon/90"
          >
            Try again
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full border border-maroon px-6 py-2.5 font-ui text-sm font-semibold text-maroon transition-colors hover:bg-maroon/10"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
