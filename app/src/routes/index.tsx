import { createFileRoute } from "@tanstack/react-router";

import { SiteNav } from "../components/log/site-nav";
import { Hero } from "../components/log/hero";
import { UniqueDestination } from "../components/log/unique-destination";
import { WithAGuide } from "../components/log/with-a-guide";
import { Memories } from "../components/log/memories";
import { UpcomingCta } from "../components/log/upcoming-cta";
import { SiteFooter } from "../components/log/site-footer";
import { fetchHomepage } from "../lib/api/content.functions";
import { sectionById } from "../lib/content";

export const Route = createFileRoute("/")({
  loader: () => fetchHomepage(),
  component: Index,
});

function Index() {
  const { sections } = Route.useLoaderData();

  return (
    <div className="bg-navy">
      <SiteNav />
      <main>
        <Hero section={sectionById(sections, "hero")} />
        <UniqueDestination section={sectionById(sections, "unique")} />
        <WithAGuide section={sectionById(sections, "guide")} />
        <Memories section={sectionById(sections, "memories")} />
        <UpcomingCta section={sectionById(sections, "upcoming")} />
      </main>
      <SiteFooter />
    </div>
  );
}
