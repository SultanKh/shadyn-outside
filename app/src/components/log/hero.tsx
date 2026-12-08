import { useEffect, useRef } from "react";

import { defaultSections, safeAssetUrl, sectionPhotos, type SiteSection } from "../../lib/content";

/**
 * Hero: full-screen footage, one title, one line of copy, one link.
 * The seeded still is only the poster for that loop. A photo chosen in
 * admin replaces the loop, which is what the editor already shows.
 * Scroll shears the two title lines apart by a small amount (kinetic type
 * opener, D3 in the design brief) and that is the only hero motion.
 */

const seededHeroImage =
  safeAssetUrl(defaultSections.find((section) => section.id === "hero")?.imageUrl ?? "") || "";

export function Hero({ section }: { section: SiteSection }) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    let frame = 0;
    const apply = () => {
      frame = 0;
      const height = window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, window.scrollY / (height * 0.9)));
      const travel = window.innerWidth < 768 ? 10 : 26;
      node.style.setProperty("--hero-shear", (progress * travel).toFixed(2));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const photo = sectionPhotos(section)[0];
  const image = safeAssetUrl(photo?.src ?? "") || "";
  const video = safeAssetUrl(section.videoUrl) || "";
  const cta = safeAssetUrl(section.ctaHref) || "";
  const showStill = Boolean(image) && (image !== seededHeroImage || !video);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative isolate flex min-h-dvh flex-col justify-end overflow-hidden bg-navy pb-16 pt-24"
    >
      {showStill ? (
        <img
          src={image}
          alt={photo?.alt || section.imageAlt}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-90"
        />
      ) : video ? (
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-90"
          src={video}
          poster={image || undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-navy/40" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-navy/60" aria-hidden />

      <div className="px-[var(--page-gutter)]">
        <h1 className="face-display text-ivory">
          <span className="hero-track-a block text-[clamp(2.4rem,8.4vw,7.2rem)]">{section.title}</span>
          <span className="hero-track-b block text-[clamp(2.4rem,8.4vw,7.2rem)]">
            {section.titleSecondary}
          </span>
        </h1>

        <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-[38ch] text-[1.0625rem] leading-relaxed text-mist">{section.body}</p>

          {section.ctaLabel && cta ? (
            <a href={cta} className="group inline-flex w-fit items-center gap-3">
              <span className="quiet-link face-mono text-[0.72rem] text-ivory">{section.ctaLabel}</span>
              <span
                aria-hidden
                className="block h-px w-8 bg-mist/50 transition-all duration-300 ease-out group-hover:w-12 group-hover:bg-clay"
              />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
