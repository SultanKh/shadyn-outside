import { useEffect, useRef, useState } from "react";

import { tripStartDate } from "../../lib/trips";
import { useLocale } from "./locale-provider";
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
  stops,
  shadow,
  shadowReach,
  paused = false,
}: {
  images: SlideImage[];
  name: string;
  route: string;
  dates: string;
  length: string;
  stops: string[];
  shadow: number;
  shadowReach: number;
  paused?: boolean;
}) {
  const { t } = useLocale();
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
            <StopLabels stops={stops} label={t("stops")} />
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
          <StopLabels stops={stops} label={t("stops")} />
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

function StopLabels({ stops, label }: { stops: string[]; label: string }) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const measure = () => {
      const narrow = window.matchMedia("(max-width: 767px)").matches;
      setOverflowing(narrow && scroller.scrollWidth > scroller.clientWidth + 1);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [stops]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || stops.length < 2) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    let paused = false;
    let timer = 0;

    const step = () => {
      if (paused || !mobileQuery.matches) return;
      if (scroller.scrollWidth <= scroller.clientWidth + 1) return;

      const items = [...scroller.querySelectorAll<HTMLElement>("[data-stop]")];
      if (items.length < 2) return;

      const rtl = getComputedStyle(scroller).direction === "rtl";
      const scrollerBox = scroller.getBoundingClientRect();
      const edge = rtl ? scrollerBox.right : scrollerBox.left;
      const startOf = (item: HTMLElement) => {
        const box = item.getBoundingClientRect();
        return rtl ? box.right : box.left;
      };
      const current = items.findIndex((item) => {
        const start = startOf(item);
        return rtl ? start <= edge + 4 : start >= edge - 4;
      });
      const next = items[(current < 0 ? 0 : current + 1) % items.length];
      scroller.scrollBy({ left: startOf(next) - edge, behavior: "smooth" });
    };

    const start = () => {
      window.clearInterval(timer);
      if (mobileQuery.matches) timer = window.setInterval(step, 2800);
    };

    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
    };

    mobileQuery.addEventListener("change", start);
    scroller.addEventListener("pointerdown", pause);
    window.addEventListener("pointerup", resume);
    window.addEventListener("pointercancel", resume);
    start();

    return () => {
      window.clearInterval(timer);
      mobileQuery.removeEventListener("change", start);
      scroller.removeEventListener("pointerdown", pause);
      window.removeEventListener("pointerup", resume);
      window.removeEventListener("pointercancel", resume);
    };
  }, [stops]);

  if (stops.length === 0) return null;

  return (
    <ul
      ref={scrollerRef}
      aria-label={label}
      className={`stop-labels pointer-events-auto relative z-20 mb-3 flex w-full min-w-0 max-w-full flex-nowrap gap-2 overflow-x-auto md:flex-wrap md:overflow-visible${overflowing ? " stop-labels-overflow" : ""}`}
    >
      {stops.map((stop, index) => (
        <li key={`${stop}-${index}`} data-stop className="stop-label">
          <span aria-hidden className="stop-label-mark" />
          {stop}
        </li>
      ))}
    </ul>
  );
}
