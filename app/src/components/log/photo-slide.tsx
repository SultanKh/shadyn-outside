import { useState } from "react";

import { useLocale } from "./locale-provider";

type SlideImage = { src: string; alt: string };

export function NextArrow({ onClick, label }: { onClick: () => void; label?: string }) {
  const { t } = useLocale();
  const name = label ?? t("nextPhoto");
  return (
    <button
      type="button"
      aria-label={name}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="pointer-events-auto absolute right-4 top-1/2 z-20 -translate-y-1/2 text-[1.75rem] leading-none text-ivory drop-shadow-[0_1px_2px_rgba(38,52,61,0.9)] transition-colors hover:text-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory md:right-6"
    >
      <span aria-hidden>{"\u2192"}</span>
    </button>
  );
}

export function PhotoSlide({
  images,
  className = "",
  imgClassName = "",
  children,
}: {
  images: SlideImage[];
  className?: string;
  imgClassName?: string;
  children?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const image = count ? images[index % count] : null;

  return (
    <div className={className}>
      <div className="relative h-full w-full overflow-hidden">
        {image ? (
          <img src={image.src} alt={image.alt} className={imgClassName} />
        ) : (
          <div className={`bg-ocean ${imgClassName}`} />
        )}
        {children}
        {count > 1 ? <NextArrow onClick={() => setIndex((current) => (current + 1) % count)} /> : null}
      </div>
    </div>
  );
}
