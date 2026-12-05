import { safeAssetUrl, type SiteSection } from "../../lib/content";

export function UniqueDestination({ section }: { section: SiteSection }) {
  const image = safeAssetUrl(section.imageUrl) || "";

  return (
    <section id="unique" className="relative isolate flex min-h-[80dvh] flex-col justify-end overflow-hidden border-t border-mist/15">
      {image ? (
        <img
          src={image}
          alt={section.imageAlt}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-navy/35" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-navy/70" aria-hidden />

      <div className="px-[var(--page-gutter)] pb-16 pt-40">
        <h2 className="face-display text-[clamp(2.2rem,6.4vw,5rem)] text-ivory">{section.title}</h2>
        <p className="mt-6 max-w-[46ch] text-mist">{section.body}</p>
      </div>
    </section>
  );
}
