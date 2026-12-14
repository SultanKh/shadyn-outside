import { sectionPhotos, type SiteSection } from "../../lib/content";
import { PhotoSlide } from "./photo-slide";
import { NavyWash } from "./shadow-wash";

export function Memories({ section }: { section: SiteSection }) {
  const images = sectionPhotos(section);

  return (
    <section className="border-t-[3px] border-ivory pb-4 pt-24 md:pt-32">
      <div className="flex flex-col gap-5 px-[var(--page-gutter)] md:flex-row md:items-end md:justify-between">
        <h2 className="face-display text-[clamp(2.1rem,5.6vw,4.2rem)] text-ivory">{section.title}</h2>
        <p className="face-mono max-w-[30ch] text-steel">{section.kicker}</p>
      </div>

      <figure className="mt-12 md:mt-16">
        <PhotoSlide
          images={images}
          imgClassName="aspect-[3/2] w-full object-cover md:aspect-[21/9]"
        >
          <NavyWash level={section.shadow} reach={section.shadowReach} />
        </PhotoSlide>
        <figcaption className="hairline mx-[var(--page-gutter)] flex flex-col gap-2 pt-4 text-[0.95rem] text-mist sm:flex-row sm:justify-between">
          <span>{section.caption}</span>
          <span className="face-mono text-steel">{section.captionSecondary}</span>
        </figcaption>
      </figure>
    </section>
  );
}
