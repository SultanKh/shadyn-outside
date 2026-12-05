import { createFileRoute } from "@tanstack/react-router";

import { SiteNav } from "../components/log/site-nav";
import { SiteFooter } from "../components/log/site-footer";
import { TripsAccordion } from "../components/log/trips-accordion";
import { fetchTripsPage } from "../lib/api/content.functions";

export const Route = createFileRoute("/upcoming-trips")({
  loader: () => fetchTripsPage(),
  head: () => ({
    meta: [
      { title: "Upcoming Trips, Outside With Shadyn" },
      {
        name: "description",
        content: "Open a trip for dates and photos, then sign up with your name and number.",
      },
    ],
  }),
  component: UpcomingTripsPage,
});

function UpcomingTripsPage() {
  const { trips } = Route.useLoaderData();

  return (
    <div className="bg-navy">
      <SiteNav />
      <main className="px-[var(--page-gutter)] pb-24 pt-32 md:pt-40">
        <header className="flex flex-col gap-6 border-b border-mist/20 pb-10 md:flex-row md:items-end md:justify-between">
          <h1 className="face-display text-[clamp(2.4rem,7vw,5.2rem)] text-ivory">
            Upcoming trips
          </h1>
          <p className="face-mono max-w-[34ch] text-steel">
            Open a trip, look at the gallery, sign up with your number
          </p>
        </header>

        <TripsAccordion trips={trips} />
      </main>
      <SiteFooter />
    </div>
  );
}
