import { safeAssetUrl, type SiteSection } from "../../lib/content";

export function WithAGuide({ section }: { section: SiteSection }) {
  const image = safeAssetUrl(section.imageUrl) || "";

  return (
    <section className="border-t border-mist/15 px-[var(--page-gutter)] py-24 md:py-32">
      <figure className="mx-auto max-w-[900px]">
        {/* Photo frame: ivory mat with a hairline surround, like a mounted print. */}
        <div className="border border-mist/25 bg-ivory p-2 shadow-none md:p-3">
          <div className="relative overflow-hidden bg-ocean">
            {image ? (
              <img
                src={image}
                alt={section.imageAlt}
                className="aspect-[4/5] w-full object-cover sm:aspect-[4/3] md:aspect-[16/10]"
                loading="lazy"
              />
            ) : (
              <div className="aspect-[4/5] w-full bg-ocean sm:aspect-[4/3] md:aspect-[16/10]" />
            )}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-navy/60" aria-hidden />
            <h2 className="face-display absolute bottom-5 left-5 right-5 text-[clamp(1.9rem,4.6vw,3.4rem)] text-ivory md:bottom-7 md:left-7">
              {section.title}
            </h2>
          </div>
        </div>

        <figcaption className="mt-8 max-w-[56ch] text-mist md:mt-10">{section.body}</figcaption>
      </figure>
    </section>
  );
}
