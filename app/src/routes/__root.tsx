import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { FooterProvider } from "../components/log/footer-context";
import { LocaleProvider, useLocale } from "../components/log/locale-provider";
import { fetchFooter } from "../lib/api/content.functions";
import { readLocale } from "../lib/api/locale.functions";
import { reportHiggsfieldError } from "../lib/higgsfield-error-reporting";
// Page metadata (browser <title>/favicon + social og: tags) committed into the
// repo by the marketplace meta API and read at BUILD time — no runtime fetch.
import appMetaJson from "../app-meta.json";

declare const __HF_DESIGN_INSPECTOR__: boolean;

const DEFAULT_TITLE = "Outside With Shadyn";
const DEFAULT_DESCRIPTION =
  "Guided hikes in South Africa and the Swiss Alps. Groups of eight, long days, no bus tours.";

type AppMeta = {
  og_title?: string | null;
  og_description?: string | null;
  og_image_url?: string | null;
  favicon_url?: string | null;
  og_video_url?: string | null;
};

const appMeta = appMetaJson as AppMeta;

const APP_HOST_ZONES = ["higgsfield.app", "higgsfield-dev.app"];

function toOwnAssetUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith("/")) return value;
  try {
    const u = new URL(value);
    const isAppHost = APP_HOST_ZONES.some(
      (zone) => u.hostname === zone || u.hostname.endsWith(`.${zone}`),
    );
    if (isAppHost) return u.pathname + u.search;
    return value;
  } catch {
    return value;
  }
}

function buildHead(meta: AppMeta) {
  const title = meta.og_title ?? DEFAULT_TITLE;
  const description = meta.og_description ?? DEFAULT_DESCRIPTION;
  const ogImage = toOwnAssetUrl(meta.og_image_url);
  const favicon = toOwnAssetUrl(meta.favicon_url);
  const ogVideo = toOwnAssetUrl(meta.og_video_url);

  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title },
      { name: "description", content: description },
      { name: "theme-color", content: "#26343d" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Outside With Shadyn" },
      { name: "twitter:card", content: ogImage ? "summary_large_image" : "summary" },
      ...(ogImage
        ? [
            { property: "og:image", content: ogImage },
            { property: "og:image:alt", content: "Outside With Shadyn expedition log" },
            { name: "twitter:image", content: ogImage },
          ]
        : []),
      ...(ogVideo ? [{ property: "og:video", content: ogVideo }] : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@500;700&display=swap",
      },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "icon", href: "/assets/favicon.ico", sizes: "any" },
      { rel: "apple-touch-icon", href: "/assets/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/assets/favicon-16.png" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/assets/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/assets/icon-192.png" },
      ...(favicon ? [{ rel: "icon", href: favicon }] : []),
    ],
  };
}

function NotFoundComponent() {
  const { t } = useLocale();

  return (
    <main className="min-h-dvh bg-navy px-6 py-24 text-ivory">
      <div className="max-w-xl border-t border-mist/25 pt-8">
        <p className="face-mono text-steel">{t("missingKicker")}</p>
        <h1 className="face-display mt-5 text-[clamp(2rem,4.4vw,3rem)] text-ivory">{t("missingTitle")}</h1>
        <p className="mt-5 max-w-[42ch] text-mist">{t("missingBody")}</p>
        <Link to="/" className="quiet-link face-mono mt-10 inline-block text-ivory">
          {t("missingBack")}
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportHiggsfieldError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  const { t } = useLocale();

  return (
    <main className="min-h-dvh bg-navy px-6 py-24 text-ivory">
      <div className="max-w-xl border-t border-mist/25 pt-8">
        <p className="face-mono text-steel">{t("errorKicker")}</p>
        <h1 className="face-display mt-5 text-[clamp(2rem,4.4vw,3rem)] text-ivory">{t("errorTitle")}</h1>
        <p className="mt-5 max-w-[42ch] text-mist">{t("errorBody")}</p>
        <div className="mt-10 flex flex-wrap gap-8">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="face-mono bg-ivory px-6 py-3 text-navy transition-colors hover:bg-sand"
          >
            {t("errorRetry")}
          </button>
          <a href="/" className="quiet-link face-mono self-center text-ivory">
            {t("errorHome")}
          </a>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => {
    const [locale, footer] = await Promise.all([readLocale(), fetchFooter()]);
    return { locale, footer };
  },
  head: () => buildHead(appMeta),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const { locale, footer } = Route.useLoaderData();

  return (
    <LocaleProvider initial={locale}>
      <FooterProvider footer={footer}>
        <DocumentFrame>{children}</DocumentFrame>
      </FooterProvider>
    </LocaleProvider>
  );
}

function DocumentFrame({ children }: { children: ReactNode }) {
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} style={{ colorScheme: "dark" }}>
      <head>
        <HeadContent />
      </head>
      <body className="bg-navy text-ivory">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    if (!__HF_DESIGN_INSPECTOR__) {
      return;
    }

    void import("../module/design-inspector/runtime")
      .then(({ installHiggsfieldDesignInspector }) => {
        installHiggsfieldDesignInspector();
      })
      .catch((error) => {
        reportHiggsfieldError(
          error instanceof Error ? error : new Error("Failed to load design inspector"),
          {
            boundary: "higgsfield_design_inspector_import",
          },
        );
      });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
