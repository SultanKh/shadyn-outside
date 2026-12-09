import { sectionPhotos, type SiteSection } from "../../lib/content";
import { PhotoSlide } from "./photo-slide";

export function UniqueDestination({ section }: { section: SiteSection }) {
  const images = sectionPhotos(section);

  return (
    <section id="unique" className="relative isolate flex min-h-[80dvh] flex-col justify-end overflow-hidden border-t border-mist/15">
      <PhotoSlide images={images} className="absolute inset-0" imgClassName="h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-navy/35" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-navy/70" aria-hidden />

      <div className="relative z-10 px-[var(--page-gutter)] pb-16 pt-40">
        <h2 className="face-display text-[clamp(2.2rem,6.4vw,5rem)] text-ivory">{section.title}</h2>
        <p className="mt-6 max-w-[46ch] text-mist">{section.body}</p>
      </div>
    </section>
  );
}
