import { createFileRoute } from "@tanstack/react-router";

import { SiteNav } from "../components/log/site-nav";
import { SiteFooter } from "../components/log/site-footer";
import { useLocale } from "../components/log/locale-provider";
import { readLocale } from "../lib/api/locale.functions";
import { translate, type MessageKey } from "../lib/i18n";

const facts = ["aboutFactGroup", "aboutFactAid", "aboutFactPlaces"] as const satisfies readonly MessageKey[];

export const Route = createFileRoute("/about")({
  loader: () => readLocale(),
  head: ({ loaderData }) => {
    const locale = loaderData ?? "en";
    return {
      meta: [
        { title: translate(locale, "aboutTitle") },
        { name: "description", content: translate(locale, "aboutDescription") },
      ],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  const { t } = useLocale();

  return (
    <div className="bg-navy">
      <SiteNav />
      <main className="px-[var(--page-gutter)] pb-24 pt-32 md:pt-40">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <img
              src="/assets/shadyn-portrait.jpg"
              alt={t("aboutAlt")}
              width={900}
              height={1200}
              className="aspect-[4/5] w-full border-[3px] border-ivory object-cover shadow-[8px_8px_0_0_#ff5a1f]"
            />
          </div>

          <div className="lg:col-span-7 lg:pt-6">
            <h1 className="face-display text-[clamp(2.4rem,7vw,5rem)] text-ivory">Shadyn</h1>
            <p className="mt-8 max-w-[52ch] text-mist">{t("aboutLead")}</p>
            <p className="mt-5 max-w-[52ch] text-mist">{t("aboutSecond")}</p>

            <ul className="mt-12 max-w-[420px]">
              {facts.map((fact) => (
                <li key={fact} className="hairline py-4 text-[0.95rem] text-ivory">
                  {t(fact)}
                </li>
              ))}
            </ul>

            <a href="/upcoming-trips" className="brut-btn mt-12">
              {t("aboutCta")}
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
