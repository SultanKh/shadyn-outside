import { useEffect, useState } from "react";

import type { MessageKey } from "../../lib/i18n";
import { useLocale } from "./locale-provider";

const terms: { when: MessageKey; what: MessageKey }[] = [
  { when: "cancelWhen60", what: "cancelWhat60" },
  { when: "cancelWhen30", what: "cancelWhat30" },
  { when: "cancelWhenLate", what: "cancelWhatLate" },
];

export function CancellationNote({ intro, linkLabel }: { intro: string; linkLabel: string }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <p className="max-w-[62ch] text-[0.95rem] text-mist">
        {intro}{" "}
        <button type="button" onClick={() => setOpen(true)} className="quiet-link text-ivory">
          {linkLabel}
        </button>
      </p>

      {open ? (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/85 p-0 sm:items-center sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancellation-title"
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto border border-mist/25 bg-navy px-6 py-8 sm:px-9 sm:py-9"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("close")}
              className="face-mono absolute end-4 top-4 text-mist transition-colors hover:text-ivory"
            >
              {t("close")}
            </button>

            <p className="face-mono text-mist">{t("cancelKicker")}</p>
            <h2
              id="cancellation-title"
              className="face-display mt-4 pe-14 text-[clamp(1.5rem,4vw,2rem)] text-ivory"
            >
              {t("cancelTitle")}
            </h2>

            <dl className="mt-7">
              {terms.map((term) => (
                <div key={term.when} className="hairline flex items-baseline justify-between gap-6 py-3">
                  <dt className="text-[0.95rem] text-ivory">{t(term.when)}</dt>
                  <dd className="max-w-[20ch] text-end text-[0.95rem] text-mist">{t(term.what)}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 text-[0.95rem] text-mist">{t("cancelBody")}</p>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="face-mono mt-8 bg-ivory px-6 py-3 text-navy transition-colors hover:bg-clay"
            >
              {t("cancelGotIt")}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
