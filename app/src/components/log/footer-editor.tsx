import { useState } from "react";
import { useRouter } from "@tanstack/react-router";

import { saveSiteFooter } from "../../lib/api/content.functions";
import { type FooterCopy, type FooterField, type SiteFooterContent } from "../../lib/content";
import type { Locale } from "../../lib/i18n";
import { LanguageSwitch } from "./language-switch";

const labels: Record<FooterField, string> = {
  brand: "Name",
  tagline: "Line under the name",
  tripsLabel: "Trips heading",
  upcomingLabel: "Upcoming trips link",
  aboutLabel: "About link",
  contactLabel: "Contact heading",
  email: "Email",
  places: "Places",
  cancelIntro: "Cancellation line",
  cancelLink: "Cancellation link",
  credit: "Credit line",
};

export function FooterEditor({ footer }: { footer: SiteFooterContent }) {
  const router = useRouter();
  const [draft, setDraft] = useState(footer);
  const [editLocale, setEditLocale] = useState<Locale>("en");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const view = draft[editLocale];

  function setField(key: FooterField, value: string) {
    setDraft((current) => ({
      ...current,
      [editLocale]: { ...current[editLocale], [key]: value },
    }));
    setStatus("idle");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setError(null);
    try {
      const result = await saveSiteFooter({ data: draft });
      if (!result.ok) {
        setError(result.error);
        setStatus("error");
        return;
      }
      setStatus("saved");
      await router.invalidate();
    } catch {
      setError("That did not save. Try it once more.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 border-2 border-ivory">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/40 bg-ocean/45 px-[var(--page-gutter)] py-3">
        <p className="face-mono text-ivory">Footer</p>
        <div className="ml-auto flex flex-wrap items-center gap-5">
          <LanguageSwitch value={editLocale} onChange={setEditLocale} label="Footer language" />
          <button
            type="submit"
            disabled={status === "saving"}
            className="face-mono bg-ivory px-5 py-2.5 text-navy transition-colors hover:bg-clay disabled:opacity-60"
          >
            {status === "saving" ? "Saving" : status === "saved" ? "Saved" : "Save footer"}
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="border-l-2 border-sand bg-navy px-[var(--page-gutter)] py-3 text-[0.95rem] text-sand">
          {error}
        </p>
      ) : null}
      <div dir={editLocale === "ar" ? "rtl" : "ltr"}>
        <FooterPreview copy={view} onChange={setField} />
      </div>
    </form>
  );
}

function FooterPreview({
  copy,
  onChange,
}: {
  copy: FooterCopy;
  onChange: (key: FooterField, value: string) => void;
}) {
  return (
    <footer className="px-[var(--page-gutter)] pb-10 pt-12">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="min-w-0">
          <Line
            label={labels.brand}
            value={copy.brand}
            onChange={(value) => onChange("brand", value)}
            className="face-display text-[1.25rem] text-ivory"
          />
          <Line
            label={labels.tagline}
            value={copy.tagline}
            onChange={(value) => onChange("tagline", value)}
            multiline
            className="mt-3 text-[0.95rem] text-mist"
          />
        </div>

        <div className="min-w-0">
            <Line
              label={labels.tripsLabel}
              value={copy.tripsLabel}
              onChange={(value) => onChange("tripsLabel", value)}
              className="face-mono text-steel"
            />
            <ul className="mt-4 space-y-2 text-[0.95rem] text-mist">
              <li>
                <Line
                  label={labels.upcomingLabel}
                  value={copy.upcomingLabel}
                  onChange={(value) => onChange("upcomingLabel", value)}
                />
              </li>
              <li>
                <Line
                  label={labels.aboutLabel}
                  value={copy.aboutLabel}
                  onChange={(value) => onChange("aboutLabel", value)}
                />
              </li>
            </ul>
          </div>
          <div className="min-w-0">
            <Line
              label={labels.contactLabel}
              value={copy.contactLabel}
              onChange={(value) => onChange("contactLabel", value)}
              className="face-mono text-steel"
            />
            <ul className="mt-4 space-y-2 text-[0.95rem] text-mist">
              <li>
                <Line
                  label={labels.email}
                  value={copy.email}
                  onChange={(value) => onChange("email", value)}
                />
              </li>
              <li>
                <Line
                  label={labels.places}
                  value={copy.places}
                  onChange={(value) => onChange("places", value)}
                />
              </li>
            </ul>
          </div>
      </div>

      <Line
        label={labels.cancelIntro}
        value={copy.cancelIntro}
        onChange={(value) => onChange("cancelIntro", value)}
        multiline
        className="mt-10 w-full max-w-[62ch] text-[0.95rem] text-mist"
      />
      <Line
        label={labels.cancelLink}
        value={copy.cancelLink}
        onChange={(value) => onChange("cancelLink", value)}
        fit
        className="quiet-link mt-3 text-ivory"
      />

      <Line
        label={labels.credit}
        value={copy.credit}
        onChange={(value) => onChange("credit", value)}
        className="hairline face-mono mt-8 w-full pt-5 text-steel"
      />
    </footer>
  );
}

function Line({
  label,
  value,
  onChange,
  className = "",
  multiline = false,
  fit = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  multiline?: boolean;
  fit?: boolean;
}) {
  const shared = `block border-0 bg-transparent p-0 outline-none placeholder:text-current placeholder:opacity-35 hover:bg-ivory/10 focus:bg-ivory/10 ${className}`;
  if (multiline) {
    return (
      <textarea
        aria-label={label}
        value={value}
        rows={2}
        placeholder={label}
        onChange={(event) => onChange(event.target.value)}
        className={`w-full min-w-0 resize-none ${shared}`}
      />
    );
  }
  return (
      <input
        aria-label={label}
        value={value}
        placeholder={label}
        onChange={(event) => onChange(event.target.value)}
        style={fit ? { width: `${Math.max(value.length, 8) + 1}ch`, maxWidth: "100%" } : undefined}
        className={`${fit ? "max-w-full" : "w-full"} ${shared}`}
      />
  );
}
