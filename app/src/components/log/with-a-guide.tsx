import { sectionPhotos, type SiteSection } from "../../lib/content";
import { PhotoSlide } from "./photo-slide";
import { NavyWash } from "./shadow-wash";

export function WithAGuide({ section }: { section: SiteSection }) {
  const images = sectionPhotos(section);

  return (
    <section className="border-t-[3px] border-ivory px-[var(--page-gutter)] py-24 md:py-32">
      <figure className="mx-auto max-w-[900px]">
        {/* Photo frame: hard border and an offset orange shadow. */}
        <div className="border-[3px] border-ivory bg-navy shadow-[8px_8px_0_0_#ff5a1f]">
          <PhotoSlide
            images={images}
            className="bg-ocean"
            imgClassName="aspect-[4/5] w-full object-cover sm:aspect-[4/3] md:aspect-[16/10]"
          >
            <NavyWash level={section.shadow} reach={section.shadowReach} />
            <h2 className="face-display absolute bottom-0 left-0 max-w-full border-r-[3px] border-t-[3px] border-ivory bg-clay px-5 py-3 text-[clamp(1.6rem,4.2vw,3rem)] text-[#14100d]">
              {section.title}
            </h2>
          </PhotoSlide>
        </div>

        <figcaption className="mt-8 max-w-[56ch] text-mist md:mt-10">{section.body}</figcaption>
      </figure>
    </section>
  );
}
