import { safeAssetUrl, type SiteSection } from "../../lib/content";

export function UpcomingCta({ section }: { section: SiteSection }) {
  const image = safeAssetUrl(section.imageUrl) || "";
  const cta = safeAssetUrl(section.ctaHref) || "";

  return (
    <section
      id="upcoming"
      className="relative overflow-hidden border-t border-mist/15 px-[var(--page-gutter)] py-24 md:py-32"
    >
      {image ? (
        <>
          <img src={image} alt={section.imageAlt} className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-navy/55" aria-hidden />
        </>
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-[url('/assets/pattern-tile.png')] bg-[length:120px_120px] bg-repeat opacity-15 md:w-40"
        />
      )}
      <div className="relative mx-auto flex max-w-[1100px] flex-col items-start gap-10">
        <h2 className="face-display text-[clamp(2.6rem,9vw,7.4rem)] text-ivory">{section.title}</h2>
        <div className="flex w-full flex-col gap-8 border-t border-mist/25 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="face-mono text-steel">{section.kicker}</p>
          {section.ctaLabel && cta ? (
            <a
              href={cta}
              className="group inline-flex items-center gap-4 bg-ivory px-8 py-4 text-navy transition-colors duration-200 hover:bg-clay"
            >
              <span className="face-mono">{section.ctaLabel}</span>
              <span
                aria-hidden
                className="block h-px w-7 bg-navy/60 transition-all duration-300 group-hover:w-11 group-hover:bg-navy"
              />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
