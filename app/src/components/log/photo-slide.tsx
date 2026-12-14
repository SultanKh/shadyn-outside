import { useState } from "react";

import { useLocale } from "./locale-provider";

type SlideImage = { src: string; alt: string };

const KEY_ARROW =
  "pointer-events-auto absolute right-4 top-1/2 z-20 grid h-12 w-12 -translate-y-1/2 place-items-center border-[3px] border-ivory bg-clay text-[1.5rem] leading-none text-[#14100d] shadow-[4px_4px_0_0_#f6f4ef] transition-transform hover:-translate-x-0.5 hover:-translate-y-[calc(50%+2px)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ivory md:right-6";

// Trips page: a small plain arrow with no box, close to the photo it sits on.
const SUBTLE_ARROW =
  "pointer-events-auto absolute right-2 top-1/2 z-20 -translate-y-1/2 p-3 text-[1.125rem] leading-none text-ivory/65 transition-colors hover:text-ivory focus-visible:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ivory md:right-4";

export function NextArrow({
  onClick,
  label,
  subtle = false,
}: {
  onClick: () => void;
  label?: string;
  subtle?: boolean;
}) {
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
      className={subtle ? SUBTLE_ARROW : KEY_ARROW}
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
