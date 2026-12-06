import { createFileRoute } from "@tanstack/react-router";

import { SiteNav } from "../components/log/site-nav";
import { Hero } from "../components/log/hero";
import { UniqueDestination } from "../components/log/unique-destination";
import { WithAGuide } from "../components/log/with-a-guide";
import { Memories } from "../components/log/memories";
import { UpcomingCta } from "../components/log/upcoming-cta";
import { SiteFooter } from "../components/log/site-footer";
import { useLocale } from "../components/log/locale-provider";
import { fetchHomepage } from "../lib/api/content.functions";
import { readLocale } from "../lib/api/locale.functions";
import { localizeSection, sectionById, type SiteSection } from "../lib/content";
import { translate } from "../lib/i18n";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [page, locale] = await Promise.all([fetchHomepage(), readLocale()]);
    return { ...page, locale };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    return {
      meta: [
        { title: translate(locale, "homeTitle") },
        { name: "description", content: translate(locale, "homeDescription") },
      ],
    };
  },
  component: Index,
});

function Index() {
  const { sections } = Route.useLoaderData();
  const { locale } = useLocale();
  const localized = sections.map((section: SiteSection) => localizeSection(section, locale));

  return (
    <div className="bg-navy">
      <SiteNav />
      <main>
        <Hero section={sectionById(localized, "hero")} />
        <UniqueDestination section={sectionById(localized, "unique")} />
        <WithAGuide section={sectionById(localized, "guide")} />
        <Memories section={sectionById(localized, "memories")} />
        <UpcomingCta section={sectionById(localized, "upcoming")} />
      </main>
      <SiteFooter />
    </div>
  );
}
