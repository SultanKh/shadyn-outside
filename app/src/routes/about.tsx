import { createFileRoute } from "@tanstack/react-router";

import { SiteNav } from "../components/log/site-nav";
import { SiteFooter } from "../components/log/site-footer";
import { useLocale } from "../components/log/locale-provider";
import { fetchHomepage } from "../lib/api/content.functions";
import { readLocale } from "../lib/api/locale.functions";
import { localizeSection, sectionById, sectionPhotos } from "../lib/content";
import { translate } from "../lib/i18n";

export const Route = createFileRoute("/about")({
  loader: async () => {
    const [page, locale] = await Promise.all([fetchHomepage(), readLocale()]);
    return { section: sectionById(page.sections, "about"), locale };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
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
  const { section } = Route.useLoaderData();
  const { locale } = useLocale();
  const copy = localizeSection(section, locale);
  const photo = sectionPhotos(copy)[0];
  const facts = copy.kicker
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="bg-navy">
      <SiteNav />
      <main className="px-[var(--page-gutter)] pb-24 pt-32 md:pt-40">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            {photo?.src ? (
              <img
                src={photo.src}
                alt={photo.alt.trim() || copy.imageAlt}
                width={900}
                height={1200}
                className="aspect-[4/5] w-full object-cover"
              />
            ) : null}
          </div>

          <div className="lg:col-span-7 lg:pt-6">
            <h1 className="face-display text-[clamp(2.4rem,7vw,5rem)] text-ivory">{copy.title}</h1>
            {copy.body ? <p className="mt-8 max-w-[52ch] text-mist">{copy.body}</p> : null}
            {copy.caption ? <p className="mt-5 max-w-[52ch] text-mist">{copy.caption}</p> : null}

            {facts.length ? (
              <ul className="mt-12 max-w-[420px]">
                {facts.map((fact, index) => (
                  <li key={`${index}-${fact}`} className="hairline py-4 text-[0.95rem] text-ivory">
                    {fact}
                  </li>
                ))}
              </ul>
            ) : null}

            {copy.ctaLabel ? (
              <a href={copy.ctaHref || "/upcoming-trips"} className="quiet-link face-mono mt-12 inline-block text-ivory">
                {copy.ctaLabel}
              </a>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
