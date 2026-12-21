import { useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";

import { saveHomepageSection } from "../../lib/api/content.functions";
import { clampShadow, safeAssetUrl, sectionPhotos, type SiteSection } from "../../lib/content";
import { NavyWash, ShadowDrag } from "./shadow-wash";
import type { Locale } from "../../lib/i18n";
import { PhotoSet, type EditablePhoto } from "./photo-set";
import { PhotoSlide } from "./photo-slide";
import { SectionBreaker } from "./section-breaker";
import { LanguageSwitch } from "./language-switch";

// Homepage blocks drawn like the public page. The words are edited in place.
// The link path is not shown; the saved path is sent back unchanged.

type TextKey =
  | "title"
  | "titleSecondary"
  | "body"
  | "kicker"
  | "caption"
  | "captionSecondary"
  | "ctaLabel"
  | "imageUrl"
  | "imageAlt"
  | "videoUrl";

const saveButtonClass =
  "face-mono bg-ivory px-5 py-2.5 text-navy transition-colors hover:bg-clay disabled:opacity-60";

const copyKeys = new Set<TextKey>([
  "title",
  "titleSecondary",
  "body",
  "kicker",
  "caption",
  "captionSecondary",
  "ctaLabel",
  "imageAlt",
]);

function presentSection(draft: SiteSection, locale: Locale): SiteSection {
  if (locale === "en") return draft;
  return {
    ...draft,
    title: draft.titleAr,
    titleSecondary: draft.titleSecondaryAr,
    body: draft.bodyAr,
    kicker: draft.kickerAr,
    caption: draft.captionAr,
    captionSecondary: draft.captionSecondaryAr,
    ctaLabel: draft.ctaLabelAr,
    imageAlt: draft.imageAltAr,
  };
}

function writeCopy(draft: SiteSection, locale: Locale, key: TextKey, value: string): SiteSection {
  if (locale === "ar" && copyKeys.has(key)) return { ...draft, [`${key}Ar`]: value } as SiteSection;
  return { ...draft, [key]: value };
}

export function HomepageEditor({ sections }: { sections: SiteSection[] }) {
  const [editLocale, setEditLocale] = useState<Locale>("en");

  return (
    <div className="-mx-[var(--page-gutter)] mt-8">
      <div className="mb-6 flex items-center justify-end gap-4 px-[var(--page-gutter)]">
        <span className="face-mono text-steel">Homepage language</span>
        <LanguageSwitch value={editLocale} onChange={setEditLocale} label="Homepage language" />
      </div>
      {sections.map((section, index) => (
        <div key={section.id}>
          {index > 0 ? <SectionBreaker /> : null}
          <HomepageSection section={section} editLocale={editLocale} />
        </div>
      ))}
    </div>
  );
}

function HomepageSection({ section, editLocale }: { section: SiteSection; editLocale: Locale }) {
  const router = useRouter();
  const [draft, setDraft] = useState(section);
  const [photos, setPhotos] = useState<EditablePhoto[]>(() => sectionPhotos(section));
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [photoOpen, setPhotoOpen] = useState(false);

  const view = presentSection(draft, editLocale);

  function setField(key: TextKey, value: string) {
    setDraft((current) => writeCopy(current, editLocale, key, value));
    setStatus("idle");
  }

  function setShadow(level: number) {
    setDraft((current) => ({ ...current, shadow: clampShadow(level) }));
    setStatus("idle");
  }

  function setReach(reach: number) {
    setDraft((current) => ({ ...current, shadowReach: clampShadow(reach) }));
    setStatus("idle");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setError(null);
    try {
      const result = await saveHomepageSection({
        data: {
          id: draft.id,
          title: draft.title,
          titleSecondary: draft.titleSecondary,
          body: draft.body,
          kicker: draft.kicker,
          caption: draft.caption,
          captionSecondary: draft.captionSecondary,
          ctaLabel: draft.ctaLabel,
          titleAr: draft.titleAr,
          titleSecondaryAr: draft.titleSecondaryAr,
          bodyAr: draft.bodyAr,
          kickerAr: draft.kickerAr,
          captionAr: draft.captionAr,
          captionSecondaryAr: draft.captionSecondaryAr,
          ctaLabelAr: draft.ctaLabelAr,
          ctaHref: draft.ctaHref,
          imageUrl: photos[0]?.src ?? "",
          imageAlt: photos[0]?.alt || draft.imageAlt,
          imageAltAr: photos[0]?.altAr || draft.imageAltAr,
          videoUrl: draft.videoUrl,
          shadow: draft.shadow,
          shadowReach: draft.shadowReach,
          photos: photos.slice(0, draft.id === "hero" || draft.id === "about" ? 1 : 3).map((photo) => ({
            src: photo.src,
            alt: photo.alt,
            altAr: photo.altAr ?? "",
          })),
        },
      });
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
    <form onSubmit={onSubmit} id={`section-${section.id}`} className="border-2 border-ivory">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/40 bg-ocean/45 px-[var(--page-gutter)] py-3">
        <p className="face-mono text-ivory">{section.label}</p>
        <div className="ml-auto flex flex-wrap items-center gap-5">
          <button type="submit" disabled={status === "saving"} className={saveButtonClass}>
            {status === "saving" ? "Saving" : status === "saved" ? "Saved" : "Save this section"}
          </button>
          <button
            type="button"
            aria-expanded={photoOpen}
            onClick={() => setPhotoOpen((open) => !open)}
            className="face-mono text-ivory hover:text-sand"
          >
            {photoOpen ? "Close" : "Edit"}
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="border-l-2 border-sand bg-navy px-[var(--page-gutter)] py-3 text-[0.95rem] text-sand">
          {error}
        </p>
      ) : null}
      {photoOpen ? (
        <PhotoFields
          draft={draft}
          photos={photos}
          shadow={draft.shadow}
          onShadow={setShadow}
          onPhotos={(next) => {
            setPhotos(next);
            setStatus("idle");
          }}
        />
      ) : null}
      <div dir={editLocale === "ar" ? "rtl" : "ltr"}>
        <SectionVisual
          draft={view}
          photos={photos}
          setField={setField}
          editing={photoOpen}
          onReach={setReach}
        />
      </div>
    </form>
  );
}

function PhotoFields({
  draft,
  photos,
  shadow,
  onShadow,
  onPhotos,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  shadow: number;
  onShadow: (level: number) => void;
  onPhotos: (photos: EditablePhoto[]) => void;
}) {
  const max = draft.id === "hero" || draft.id === "about" ? 1 : 3;

  return (
    <div className="border-b border-mist/25 bg-navy px-[var(--page-gutter)] py-5">
      {draft.id === "about" ? null : (
        <>
          <ShadowDrag level={shadow} onChange={onShadow} />
          <p className="face-mono mt-3 text-steel">Drag the line on the photo up or down to set how high the shade climbs.</p>
        </>
      )}
      <div className={draft.id === "about" ? "" : "mt-5"}>
        <PhotoSet photos={photos} max={max} preview={false} onChange={onPhotos} />
      </div>
    </div>
  );
}

function SectionVisual({
  draft,
  photos,
  setField,
  editing,
  onReach,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  setField: (key: TextKey, value: string) => void;
  editing: boolean;
  onReach: (reach: number) => void;
}) {
  switch (draft.id) {
    case "hero":
      return <HeroVisual draft={draft} photos={photos} setField={setField} editing={editing} onReach={onReach} />;
    case "unique":
      return <UniqueVisual draft={draft} photos={photos} setField={setField} editing={editing} onReach={onReach} />;
    case "guide":
      return <GuideVisual draft={draft} photos={photos} setField={setField} editing={editing} onReach={onReach} />;
    case "memories":
      return <MemoriesVisual draft={draft} photos={photos} setField={setField} editing={editing} onReach={onReach} />;
    case "upcoming":
      return <UpcomingVisual draft={draft} photos={photos} setField={setField} editing={editing} onReach={onReach} />;
    case "about":
      return <AboutVisual draft={draft} photos={photos} setField={setField} />;
    default:
      return null;
  }
}

function HeroVisual({
  draft,
  photos,
  setField,
  editing,
  onReach,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  setField: (key: TextKey, value: string) => void;
  editing: boolean;
  onReach: (reach: number) => void;
}) {
  const video = safeAssetUrl(draft.videoUrl) || "";
  const poster = safeAssetUrl(photos[0]?.src ?? "") || "";

  return (
    <section className="relative isolate flex min-h-[88dvh] flex-col justify-end overflow-hidden bg-navy pb-16 pt-24">
      {poster ? (
        <img src={poster} alt={draft.imageAlt} className="absolute inset-0 -z-10 h-full w-full object-cover" />
      ) : video ? (
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          src={video}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : null}
      <NavyWash level={draft.shadow} reach={draft.shadowReach} editing={editing} onReach={onReach} />

      <div className="pointer-events-none relative z-10 px-[var(--page-gutter)] [&_textarea]:pointer-events-auto">
        <h2 className="face-display text-ivory">
          <FitText
            label="Title, first line"
            value={draft.title}
            onChange={(value) => setField("title", value)}
            singleLine
            className="w-full text-[clamp(2.4rem,8.4vw,7.2rem)] text-ivory"
          />
          <FitText
            label="Title, second line"
            value={draft.titleSecondary}
            onChange={(value) => setField("titleSecondary", value)}
            singleLine
            className="w-full text-[clamp(2.4rem,8.4vw,7.2rem)] text-ivory"
          />
        </h2>
        <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <FitText
            label="Line under the title"
            value={draft.body}
            onChange={(value) => setField("body", value)}
            rows={3}
            className="w-full max-w-[38ch] text-[1.0625rem] leading-relaxed text-mist"
          />
          <div className="inline-flex w-fit items-center gap-3">
            <FitText
              label="Link text"
              value={draft.ctaLabel}
              onChange={(value) => setField("ctaLabel", value)}
              singleLine
              fitWidth
              className="quiet-link face-mono text-[0.72rem] text-ivory"
            />
            <span aria-hidden className="block h-px w-8 bg-mist/50" />
          </div>
        </div>
      </div>
    </section>
  );
}

function UniqueVisual({
  draft,
  photos,
  setField,
  editing,
  onReach,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  setField: (key: TextKey, value: string) => void;
  editing: boolean;
  onReach: (reach: number) => void;
}) {
  return (
    <section className="relative isolate flex min-h-[80dvh] flex-col justify-end overflow-hidden bg-navy">
      <PhotoSlide images={photos} className="absolute inset-0" imgClassName="h-full w-full object-cover" />
      <NavyWash level={draft.shadow} reach={draft.shadowReach} editing={editing} onReach={onReach} />
      <div className="pointer-events-none relative z-10 px-[var(--page-gutter)] pb-16 pt-40 [&_textarea]:pointer-events-auto">
        <FitText
          label="Title"
          value={draft.title}
          onChange={(value) => setField("title", value)}
          singleLine
          className="face-display w-full text-[clamp(2.2rem,6.4vw,5rem)] text-ivory"
        />
        <FitText
          label="Text"
          value={draft.body}
          onChange={(value) => setField("body", value)}
          rows={3}
          className="mt-6 w-full max-w-[46ch] text-mist"
        />
      </div>
    </section>
  );
}

function GuideVisual({
  draft,
  photos,
  setField,
  editing,
  onReach,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  setField: (key: TextKey, value: string) => void;
  editing: boolean;
  onReach: (reach: number) => void;
}) {

  return (
    <section className="bg-navy px-[var(--page-gutter)] py-24 md:py-32">
      <figure className="mx-auto max-w-[900px]">
        <div className="border border-mist/25 bg-ivory p-2 md:p-3">
          <PhotoSlide
            images={photos}
            className="bg-ocean"
            imgClassName="aspect-[4/5] w-full object-cover sm:aspect-[4/3] md:aspect-[16/10]"
          >
            <NavyWash level={draft.shadow} reach={draft.shadowReach} editing={editing} onReach={onReach} />
            <div className="absolute bottom-5 left-5 right-5 md:bottom-7 md:left-7 md:right-7">
              <FitText
                label="Title"
                value={draft.title}
                onChange={(value) => setField("title", value)}
                singleLine
                className="face-display w-full text-[clamp(1.9rem,4.6vw,3.4rem)] text-ivory"
              />
            </div>
          </PhotoSlide>
        </div>
        <FitText
          label="Caption"
          value={draft.body}
          onChange={(value) => setField("body", value)}
          rows={3}
          className="mt-8 w-full max-w-[56ch] text-mist md:mt-10"
        />
      </figure>
    </section>
  );
}

function MemoriesVisual({
  draft,
  photos,
  setField,
  editing,
  onReach,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  setField: (key: TextKey, value: string) => void;
  editing: boolean;
  onReach: (reach: number) => void;
}) {

  return (
    <section className="bg-navy pb-4 pt-24 md:pt-32">
      <div className="flex flex-col gap-5 px-[var(--page-gutter)] md:flex-row md:items-end md:justify-between">
        <FitText
          label="Title"
          value={draft.title}
          onChange={(value) => setField("title", value)}
          singleLine
          className="face-display w-full text-[clamp(2.1rem,5.6vw,4.2rem)] text-ivory md:flex-1"
        />
        <FitText
          label="Note beside the title"
          value={draft.kicker}
          onChange={(value) => setField("kicker", value)}
          rows={2}
          className="face-mono w-full max-w-[30ch] text-steel"
        />
      </div>
      <figure className="mt-12 md:mt-16">
        <PhotoSlide images={photos} imgClassName="aspect-[3/2] w-full object-cover md:aspect-[21/9]">
          <NavyWash level={draft.shadow} reach={draft.shadowReach} editing={editing} onReach={onReach} />
        </PhotoSlide>
        <div className="hairline mx-[var(--page-gutter)] flex flex-col gap-2 pt-4 text-[0.95rem] text-mist sm:flex-row sm:justify-between">
          <FitText
            label="Caption"
            value={draft.caption}
            onChange={(value) => setField("caption", value)}
            singleLine
            className="w-full text-[0.95rem] text-mist sm:flex-1"
          />
          <FitText
            label="Caption, second line"
            value={draft.captionSecondary}
            onChange={(value) => setField("captionSecondary", value)}
            singleLine
            className="face-mono w-full text-steel sm:max-w-[36ch] sm:text-right"
          />
        </div>
      </figure>
    </section>
  );
}

function UpcomingVisual({
  draft,
  photos,
  setField,
  editing,
  onReach,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  setField: (key: TextKey, value: string) => void;
  editing: boolean;
  onReach: (reach: number) => void;
}) {

  return (
    <section className="relative overflow-hidden bg-navy px-[var(--page-gutter)] py-24 md:py-32">
      {photos.length ? (
        <>
          <PhotoSlide images={photos} className="absolute inset-0" imgClassName="h-full w-full object-cover" />
          <NavyWash level={draft.shadow} reach={draft.shadowReach} editing={editing} onReach={onReach} />
        </>
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-[url('/assets/pattern-tile.png')] bg-[length:120px_120px] bg-repeat opacity-15 md:w-40"
        />
      )}
      <div className="pointer-events-none relative z-10 mx-auto flex max-w-[1100px] flex-col items-start gap-10 [&_textarea]:pointer-events-auto">
        <FitText
          label="Title"
          value={draft.title}
          onChange={(value) => setField("title", value)}
          singleLine
          className="face-display w-full text-[clamp(2.6rem,9vw,7.4rem)] text-ivory"
        />
        <div className="flex w-full flex-col gap-8 border-t border-mist/25 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <FitText
            label="Line under the title"
            value={draft.kicker}
            onChange={(value) => setField("kicker", value)}
            singleLine
            className="face-mono w-full max-w-[40ch] text-steel"
          />
          <span className="pointer-events-auto inline-flex items-center gap-4 bg-ivory px-8 py-4 text-navy">
            <FitText
              label="Button text"
              value={draft.ctaLabel}
              onChange={(value) => setField("ctaLabel", value)}
              singleLine
              tone="ink"
              fitWidth
              className="face-mono text-navy"
            />
            <span aria-hidden className="block h-px w-7 shrink-0 bg-navy/60" />
          </span>
        </div>
      </div>
    </section>
  );
}

function AboutVisual({
  draft,
  photos,
  setField,
}: {
  draft: SiteSection;
  photos: EditablePhoto[];
  setField: (key: TextKey, value: string) => void;
}) {
  const photo = photos[0];
  const facts = factLines(draft.kicker);

  function setFact(index: number, value: string) {
    const next = facts.slice();
    next[index] = value;
    setField("kicker", next.join("\n"));
  }

  return (
    <section className="bg-navy px-[var(--page-gutter)] py-16 md:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          {photo?.src ? (
            <img src={photo.src} alt={photo.alt || draft.imageAlt} className="aspect-[4/5] w-full object-cover" />
          ) : (
            <div className="grid aspect-[4/5] w-full place-items-center bg-ocean">
              <span className="face-mono text-mist">No photo yet</span>
            </div>
          )}
        </div>
        <div className="lg:col-span-7 lg:pt-6">
          <FitText
            label="Name"
            value={draft.title}
            onChange={(value) => setField("title", value)}
            singleLine
            className="face-display w-full text-[clamp(2.4rem,7vw,5rem)] text-ivory"
          />
          <FitText
            label="First paragraph"
            value={draft.body}
            onChange={(value) => setField("body", value)}
            rows={3}
            className="mt-8 w-full max-w-[52ch] text-mist"
          />
          <FitText
            label="Second paragraph"
            value={draft.caption}
            onChange={(value) => setField("caption", value)}
            rows={3}
            className="mt-5 w-full max-w-[52ch] text-mist"
          />
          <ul className="mt-12 max-w-[420px]">
            {facts.map((fact, index) => (
              <li key={index} className="hairline py-4 text-[0.95rem] text-ivory">
                <FitText
                  label={`Fact ${index + 1}`}
                  value={fact}
                  onChange={(value) => setFact(index, value)}
                  singleLine
                  className="w-full text-[0.95rem] text-ivory"
                />
              </li>
            ))}
          </ul>
          <div className="mt-12 inline-flex">
            <FitText
              label="Link text"
              value={draft.ctaLabel}
              onChange={(value) => setField("ctaLabel", value)}
              singleLine
              fitWidth
              className="quiet-link face-mono text-ivory"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function factLines(value: string): string[] {
  const lines = value.split("\n");
  while (lines.length < 3) lines.push("");
  return lines.slice(0, 3);
}

function FitText({
  label,
  value,
  onChange,
  className,
  rows = 1,
  singleLine = false,
  tone = "paper",
  fitWidth = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  rows?: number;
  singleLine?: boolean;
  tone?: "paper" | "ink";
  fitWidth?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${node.scrollHeight}px`;
  }, [value]);

  const hover = tone === "ink" ? "hover:bg-navy/10 focus:bg-navy/10" : "hover:bg-ivory/10 focus:bg-ivory/10";

  return (
    <textarea
      ref={ref}
      aria-label={label}
      value={value}
      rows={rows}
      cols={1}
      placeholder={label}
      onKeyDown={(event) => {
        if (singleLine && event.key === "Enter") event.preventDefault();
      }}
      onChange={(event) => onChange(event.target.value)}
      style={fitWidth ? { width: `${Math.max(value.length, 8) + 3}ch` } : undefined}
      className={`block min-w-0 resize-none overflow-hidden border-0 bg-transparent p-0 outline-none placeholder:text-current placeholder:opacity-35 ${hover} ${className}`}
    />
  );
}
