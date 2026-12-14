import { createFileRoute } from "@tanstack/react-router";

import { SiteNav } from "../components/log/site-nav";
import { SiteFooter } from "../components/log/site-footer";
import { TripsAccordion } from "../components/log/trips-accordion";
import { useLocale } from "../components/log/locale-provider";
import { fetchTripsPage } from "../lib/api/content.functions";
import { readLocale } from "../lib/api/locale.functions";
import { translate } from "../lib/i18n";
import { localizeTrip, type Trip } from "../lib/trips";

export const Route = createFileRoute("/upcoming-trips")({
  loader: async () => {
    const [page, locale] = await Promise.all([fetchTripsPage(), readLocale()]);
    return { ...page, locale };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    return {
      meta: [
        { title: translate(locale, "tripsTitle") },
        { name: "description", content: translate(locale, "tripsDescription") },
      ],
    };
  },
  component: UpcomingTripsPage,
});

function UpcomingTripsPage() {
  const { trips } = Route.useLoaderData();
  const { locale, t } = useLocale();
  const shown = trips.map((trip: Trip) => localizeTrip(trip, locale));

  return (
    <div className="bg-navy">
      <SiteNav />
      <main className="px-[var(--page-gutter)] pb-24 pt-32 md:pt-40">
        <header className="flex flex-col gap-6 border-b-[3px] border-ivory pb-10 md:flex-row md:items-end md:justify-between">
          <h1 className="face-display text-[clamp(2.4rem,7vw,5.2rem)] text-ivory">
            {t("tripsHeading")}
          </h1>
          <p className="face-mono max-w-[34ch] text-steel">{t("tripsLead")}</p>
        </header>

        <TripsAccordion trips={shown} />
      </main>
      <SiteFooter />
    </div>
  );
}
