import { createFileRoute } from "@tanstack/react-router";

import { SiteNav } from "../components/log/site-nav";
import { SiteFooter } from "../components/log/site-footer";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Shadyn, Outside With Shadyn" },
      {
        name: "description",
        content:
          "Shadyn guides hikes in the Drakensberg and the Bernese Oberland. Groups of eight, routes planned by hand.",
      },
    ],
  }),
  component: AboutPage,
});

const facts = ["Max 8 per trip", "Wilderness first aid", "Cape Town and Interlaken"];

function AboutPage() {
  return (
    <div className="bg-navy">
      <SiteNav />
      <main className="px-[var(--page-gutter)] pb-24 pt-32 md:pt-40">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <img
              src="/assets/shadyn-portrait.jpg"
              alt="Shadyn beside a trail marker on a windy ridge"
              width={900}
              height={1200}
              className="w-full object-cover aspect-[4/5]"
            />
          </div>

          <div className="lg:col-span-7 lg:pt-6">
            <h1 className="face-display text-[clamp(2.4rem,7vw,5rem)] text-ivory">Shadyn</h1>
            <p className="mt-8 max-w-[52ch] text-mist">
              Ten years guiding the Drakensberg escarpment and the Bernese Oberland, first as a
              porter, now with the map.
            </p>
            <p className="mt-5 max-w-[52ch] text-mist">
              He plans every route himself, walks at the back on the climbs, and cooks dinner on
              a gas burner.
            </p>

            <ul className="mt-12 max-w-[420px]">
              {facts.map((fact) => (
                <li key={fact} className="hairline py-4 text-[0.95rem] text-ivory">
                  {fact}
                </li>
              ))}
            </ul>

            <a href="/upcoming-trips" className="quiet-link face-mono mt-12 inline-block text-ivory">
              See upcoming trips
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
