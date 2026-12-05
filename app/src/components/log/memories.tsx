import { safeAssetUrl, type SiteSection } from "../../lib/content";

export function Memories({ section }: { section: SiteSection }) {
  const image = safeAssetUrl(section.imageUrl) || "";

  return (
    <section className="border-t border-mist/15 pb-4 pt-24 md:pt-32">
      <div className="flex flex-col gap-5 px-[var(--page-gutter)] md:flex-row md:items-end md:justify-between">
        <h2 className="face-display text-[clamp(2.1rem,5.6vw,4.2rem)] text-ivory">{section.title}</h2>
        <p className="face-mono max-w-[30ch] text-steel">{section.kicker}</p>
      </div>

      <figure className="mt-12 md:mt-16">
        {image ? (
          <img
            src={image}
            alt={section.imageAlt}
            className="w-full object-cover aspect-[3/2] md:aspect-[21/9]"
            loading="lazy"
          />
        ) : (
          <div className="aspect-[3/2] w-full bg-ocean md:aspect-[21/9]" />
        )}
        <figcaption className="hairline mx-[var(--page-gutter)] flex flex-col gap-2 pt-4 text-[0.95rem] text-mist sm:flex-row sm:justify-between">
          <span>{section.caption}</span>
          <span className="face-mono text-steel">{section.captionSecondary}</span>
        </figcaption>
      </figure>
    </section>
  );
}
