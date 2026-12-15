import { useEffect, useState } from "react";

import { tripStartDate } from "../../lib/trips";
import { NextArrow } from "./photo-slide";
import { NavyWash } from "./shadow-wash";

type SlideImage = { src: string; alt: string };

/**
 * Photo slide, no frame. Big destination title sits on the photo itself:
 * a legible ivory copy, with a second copy in overlay blend so the type
 * merges with the picture instead of floating above it.
 * One forward arrow on the right, auto advance every six seconds.
 */
export function TripSlideDeck({
  images,
  name,
  route,
  dates,
  length,
  shadow,
  shadowReach,
  paused = false,
}: {
  images: SlideImage[];
  name: string;
  route: string;
  dates: string;
  length: string;
  shadow: number;
  shadowReach: number;
  paused?: boolean;
}) {
  const start = tripStartDate(dates);
  const [index, setIndex] = useState(0);
  const count = images.length;

  useEffect(() => {
    if (count === 0) return;
    if (typeof window === "undefined") return;
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % count);
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [index, count, paused]);

  if (count === 0) {
    return (
      <div className="pointer-events-none relative z-30">
        <div className="relative grid aspect-[4/3] place-items-end bg-ocean p-6 sm:aspect-[16/10] md:aspect-[16/9]">
          <span className="date-ribbon pointer-events-none absolute start-4 top-4 md:start-6 md:top-6"><RibbonText start={start} length={length} /></span>
          <div className="pointer-events-none absolute bottom-5 start-5 end-5 z-10 md:bottom-7 md:start-8 md:end-16">
            <h2 className="face-display text-[clamp(2.1rem,6.4vw,5rem)] text-ivory">{name}</h2>
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <span className="face-mono text-steel">{route}</span>
          <span className="face-mono tabular-nums text-steel">00 / 00</span>
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none relative z-30">
      <div className="relative isolate overflow-hidden bg-ocean">
        <div
          dir="ltr"
          className="deck-track flex"
          style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
        >
          {images.map((image, slideIndex) => (
            <div key={`${image.src}-${slideIndex}`} className="w-full shrink-0 basis-full">
              <img
                src={image.src}
                alt={image.alt}
                aria-hidden={slideIndex !== index}
                className="photo-grade aspect-[4/3] w-full object-cover sm:aspect-[16/10] md:aspect-[16/9]"
                loading={slideIndex === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>

        <NavyWash level={shadow} reach={shadowReach} />

        <span className="date-ribbon pointer-events-none absolute start-4 top-4 z-10 md:start-6 md:top-6">
          <RibbonText start={start} length={length} />
        </span>

        <div className="pointer-events-none absolute bottom-5 start-5 end-5 z-10 md:bottom-7 md:start-8 md:end-16">
          <h2 className="relative face-display text-[clamp(2.1rem,6.4vw,5rem)]">
            <span className="block text-ivory/85">{name}</span>
            <span aria-hidden className="absolute inset-0 block text-ivory mix-blend-overlay">
              {name}
            </span>
          </h2>
        </div>

        {count > 1 ? (
          <NextArrow onClick={() => setIndex((current) => (current + 1) % count)} />
        ) : null}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-4">
        <span className="face-mono text-steel">{route}</span>
        <span className="face-mono tabular-nums text-steel">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

function RibbonText({ start, length }: { start: string; length: string }) {
  return (
    <>
      <bdi className="block">{start}</bdi>
      {length ? <bdi className="date-ribbon-sub block">{length}</bdi> : null}
    </>
  );
}
