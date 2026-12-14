import { sectionPhotos, type SiteSection } from "../../lib/content";
import { PhotoSlide } from "./photo-slide";
import { NavyWash } from "./shadow-wash";

export function UniqueDestination({ section }: { section: SiteSection }) {
  const images = sectionPhotos(section);

  return (
    <section id="unique" className="relative isolate flex min-h-[80dvh] flex-col justify-end overflow-hidden border-t-[3px] border-ivory">
      <PhotoSlide images={images} className="absolute inset-0" imgClassName="h-full w-full object-cover" />
      <NavyWash level={section.shadow} reach={section.shadowReach} />

      <div className="relative z-10 px-[var(--page-gutter)] pb-16 pt-40">
        <h2 className="face-display text-[clamp(2.2rem,6.4vw,5rem)] text-ivory">{section.title}</h2>
        <p className="mt-6 max-w-[46ch] text-mist">{section.body}</p>
      </div>
    </section>
  );
}
