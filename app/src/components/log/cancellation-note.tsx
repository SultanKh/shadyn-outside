import { useEffect, useState } from "react";

const terms = [
  { when: "60 or more days out", what: "Deposit refunded in full" },
  { when: "59 to 30 days", what: "Half the deposit is kept" },
  { when: "Under 30 days", what: "The deposit is kept" },
];

export function CancellationNote() {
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
        Places are held with a deposit, and every departure runs on the same terms.{" "}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="quiet-link text-ivory"
        >
          Read the cancellation terms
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
              aria-label="Close"
              className="face-mono absolute right-4 top-4 text-mist transition-colors hover:text-ivory"
            >
              Close
            </button>

            <p className="face-mono text-mist">Cancellation</p>
            <h2
              id="cancellation-title"
              className="face-display mt-4 pr-14 text-[clamp(1.5rem,4vw,2rem)] text-ivory"
            >
              How cancellation works
            </h2>

            <dl className="mt-7">
              {terms.map((term) => (
                <div
                  key={term.when}
                  className="hairline flex items-baseline justify-between gap-6 py-3"
                >
                  <dt className="text-[0.95rem] text-ivory">{term.when}</dt>
                  <dd className="max-w-[20ch] text-right text-[0.95rem] text-mist">{term.what}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 text-[0.95rem] text-mist">
              If Shadyn cancels a departure for weather or safety, the deposit is refunded in
              full or moved to the next departure, your choice. Written terms go out with the
              dates.
            </p>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="face-mono mt-8 bg-ivory px-6 py-3 text-navy transition-colors hover:bg-clay"
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
