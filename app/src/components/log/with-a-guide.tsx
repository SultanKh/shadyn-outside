import { sectionPhotos, type SiteSection } from "../../lib/content";
import { PhotoSlide } from "./photo-slide";
import { NavyWash } from "./shadow-wash";

export function WithAGuide({ section }: { section: SiteSection }) {
  const images = sectionPhotos(section);

  return (
    <section className="border-t border-mist/15 px-[var(--page-gutter)] py-24 md:py-32">
      <figure className="mx-auto max-w-[900px]">
        {/* Photo frame: ivory mat with a hairline surround, like a mounted print. */}
        <div className="border border-mist/25 bg-ivory p-2 shadow-none md:p-3">
          <PhotoSlide
            images={images}
            className="bg-ocean"
            imgClassName="aspect-[4/5] w-full object-cover sm:aspect-[4/3] md:aspect-[16/10]"
          >
            <NavyWash level={section.shadow} reach={section.shadowReach} />
            <h2 className="face-display absolute bottom-5 left-5 right-5 text-[clamp(1.9rem,4.6vw,3.4rem)] text-ivory md:bottom-7 md:left-7">
              {section.title}
            </h2>
          </PhotoSlide>
        </div>

        <figcaption className="mt-8 max-w-[56ch] text-mist md:mt-10">{section.body}</figcaption>
      </figure>
    </section>
  );
}
