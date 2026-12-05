import { useEffect, useState } from "react";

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
  paused = false,
}: {
  images: SlideImage[];
  name: string;
  route: string;
  dates: string;
  paused?: boolean;
}) {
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
          <span className="date-ribbon pointer-events-none absolute left-4 top-4 md:left-6 md:top-6">{dates}</span>
          <h2 className="face-display text-[clamp(2.1rem,6.4vw,5rem)] text-ivory">{name}</h2>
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

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to top, rgba(38,52,61,0.92), rgba(38,52,61,0.42) 55%, rgba(38,52,61,0))",
          }}
        />

        <span className="date-ribbon pointer-events-none absolute left-4 top-4 z-10 md:left-6 md:top-6">
          {dates}
        </span>

        <h2 className="pointer-events-none absolute bottom-5 left-5 right-16 face-display text-[clamp(2.1rem,6.4vw,5rem)] md:bottom-7 md:left-8">
          <span className="block text-ivory/85">{name}</span>
          <span aria-hidden className="absolute inset-0 block text-ivory mix-blend-overlay">
            {name}
          </span>
        </h2>

        <button
          type="button"
          aria-label="Next photo"
          onClick={(event) => {
            event.stopPropagation();
            setIndex((current) => (current + 1) % count);
          }}
          className="pointer-events-auto absolute right-4 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-clay bg-clay text-navy transition-colors duration-200 hover:border-ivory hover:bg-ivory hover:text-clay focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory md:right-6"
        >
          <span aria-hidden className="text-lg leading-none">
            {"\u2192"}
          </span>
        </button>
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
