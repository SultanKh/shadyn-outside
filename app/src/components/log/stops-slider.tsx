import { useCallback, useEffect, useRef, useState } from "react";

import { useLocale } from "./locale-provider";

/** Stop labels in one row that slides: swipe on touch, arrow buttons for mouse users. */
export function StopsSlider({ stops, label }: { stops: string[]; label: string }) {
  const { t, locale } = useLocale();
  const scroller = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const rtl = locale === "ar";

  const measure = useCallback(() => {
    const node = scroller.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    const pos = Math.abs(node.scrollLeft);
    setEdge({ start: max <= 1 || pos <= 1, end: max <= 1 || pos >= max - 1 });
  }, []);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [stops, measure]);

  if (stops.length === 0) return null;

  const overflowing = !(edge.start && edge.end);

  function slide(direction: 1 | -1) {
    const node = scroller.current;
    if (!node) return;
    const sign = rtl ? -direction : direction;
    node.scrollBy({ left: sign * node.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="face-mono text-steel">{label}</p>
        {overflowing ? (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={edge.start}
              onClick={() => slide(-1)}
              aria-label={t("stopsBack")}
              className="stops-btn"
            >
              <span aria-hidden>{rtl ? "→" : "←"}</span>
            </button>
            <button
              type="button"
              disabled={edge.end}
              onClick={() => slide(1)}
              aria-label={t("stopsForward")}
              className="stops-btn"
            >
              <span aria-hidden>{rtl ? "←" : "→"}</span>
            </button>
          </div>
        ) : null}
      </div>
      <ul
        ref={scroller}
        aria-label={label}
        onScroll={measure}
        className={`stops-track mt-3${overflowing ? ` stops-fade-${edge.start ? "end" : edge.end ? "start" : "both"}` : ""}`}
      >
        {stops.map((stop, index) => (
          <li key={`${stop}-${index}`} className="stop-label">
            <span aria-hidden className="stop-label-mark" />
            {stop}
          </li>
        ))}
      </ul>
    </div>
  );
}
