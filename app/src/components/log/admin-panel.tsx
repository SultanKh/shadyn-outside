import { useLayoutEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import IconDate from "@material-symbols/svg-400/outlined/calendar_today.svg?react";
import IconEdit from "@material-symbols/svg-400/outlined/edit.svg?react";
import IconVisibility from "@material-symbols/svg-400/outlined/visibility.svg?react";
import IconVisibilityOff from "@material-symbols/svg-400/outlined/visibility_off.svg?react";

import {
  loginAdmin,
  logoutAdmin,
  removeUpcomingTrip,
  reorderUpcomingTrip,
  saveUpcomingTrip,
} from "../../lib/api/content.functions";
import { clampShadow, specsToText, type SiteFooterContent, type SiteSection, type StorageKind } from "../../lib/content";
import { slugifyTripId, type Trip } from "../../lib/trips";
import { FooterEditor } from "./footer-editor";
import { HomepageEditor } from "./homepage-editor";
import { PhotoSet } from "./photo-set";
import { SectionBreaker } from "./section-breaker";
import { NavyWash, ShadowDrag } from "./shadow-wash";

type AdminData =
  | { signedIn: false }
  | {
      signedIn: true;
      storage: StorageKind;
      sections: SiteSection[];
      trips: Trip[];
      footer: SiteFooterContent;
    };

const fieldClass =
  "w-full border-b border-mist/30 bg-transparent py-3 text-ivory outline-none transition-colors focus:border-ivory";

const buttonClass =
  "face-mono bg-ivory px-6 py-3 text-navy transition-colors hover:bg-clay disabled:opacity-60";

export function AdminPanel({ data }: { data: AdminData }) {
  if (!data.signedIn) return <AdminLogin />;
  return <AdminEditor data={data} />;
}

function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [visible, setVisible] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    setPending(true);
    setError(null);
    try {
      const result = await loginAdmin({ data: { password } });
      if (!result.ok) {
        setError(result.error);
        setPending(false);
        return;
      }
      await router.invalidate();
    } catch {
      setError("Sign-in did not go through. Try it once more.");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <p className="face-mono text-steel">Private</p>
      <h1 className="face-display mt-4 text-[clamp(2.4rem,7vw,4.6rem)] text-ivory">Admin</h1>
      <p className="mt-6 max-w-[42ch] text-mist">
        The password is the ADMIN_PASSWORD environment variable. It is not stored in the site.
      </p>
      <form onSubmit={onSubmit} className="mt-10">
        <label className="flex flex-col gap-1">
          <span className="face-mono text-mist">Password</span>
          <span className="relative">
            <input
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              required
              className={`${fieldClass} pr-10`}
            />
            <button
              type="button"
              aria-pressed={visible}
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible((current) => !current)}
              className="absolute bottom-3 right-0 grid h-8 w-8 place-items-center text-mist transition-colors hover:text-ivory"
            >
              {visible ? <IconVisibilityOff className="h-5 w-5" /> : <IconVisibility className="h-5 w-5" />}
            </button>
          </span>
        </label>
        {error ? (
          <p role="alert" className="mt-6 border-l-2 border-sand pl-4 text-[0.95rem] text-sand">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className={`${buttonClass} mt-8`}>
          {pending ? "Checking" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

type AdminView = "homepage" | "upcoming" | "footer";

function viewFromHash(hash: string): AdminView {
  const value = hash.replace(/^#/, "").toLowerCase();
  if (value === "upcomingtrip" || value === "upcoming-trip" || value === "trips") return "upcoming";
  if (value === "footer") return "footer";
  return "homepage";
}

function hashForView(view: AdminView): string {
  if (view === "upcoming") return "upcoming-trip";
  if (view === "footer") return "footer";
  return "homepage";
}

function viewNote(view: AdminView): string {
  if (view === "homepage") {
    return "Click a line to change it. Edit, at the right, uploads the photo. About is the About page. The other blocks are the homepage.";
  }
  if (view === "footer") {
    return "These are the words in the footer. The links stay put. Switch EN / AR to edit each language.";
  }
  return "These are the departures on the trips page. Each one can hold several photos.";
}

function AdminEditor({
  data,
}: {
  data: Extract<AdminData, { signedIn: true }>;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [view, setView] = useState<AdminView>("homepage");

  useLayoutEffect(() => {
    const next = viewFromHash(window.location.hash);
    setView(next);
    if (!window.location.hash) {
      const url = `${window.location.pathname}${window.location.search}#homepage`;
      window.history.replaceState(null, "", url);
    }

    function onLocation() {
      setView(viewFromHash(window.location.hash));
    }

    window.addEventListener("hashchange", onLocation);
    window.addEventListener("popstate", onLocation);
    return () => {
      window.removeEventListener("hashchange", onLocation);
      window.removeEventListener("popstate", onLocation);
    };
  }, []);

  function openView(next: AdminView) {
    setView(next);
    const hash = hashForView(next);
    if (window.location.hash === `#${hash}`) return;
    const url = `${window.location.pathname}${window.location.search}#${hash}`;
    window.history.pushState(null, "", url);
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await logoutAdmin({ data: {} });
      await router.invalidate();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div>
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="face-mono text-steel">Private</p>
            <h1 className="face-display mt-4 text-[clamp(2.4rem,7vw,4.6rem)] text-ivory">Admin</h1>
          </div>
          <button type="button" onClick={signOut} disabled={signingOut} className="face-mono text-mist hover:text-ivory">
            {signingOut ? "Signing out" : "Sign out"}
          </button>
        </div>

        <p className="mt-8 max-w-[58ch] text-mist">
          Edit sits at the top right of a block. A homepage block holds up to three photos, and a trip holds
          up to 15. The first photo is the preview.
        </p>
        <p className="face-mono mt-4 text-steel">{storageLine(data.storage)}</p>

        <nav aria-label="Admin sections" className="mt-16 flex flex-wrap gap-x-10 gap-y-3 border-b-2 border-ivory">
          <button
            type="button"
            aria-current={view === "homepage" ? "page" : undefined}
            onClick={() => openView("homepage")}
            className={`face-display -mb-0.5 border-b-2 pb-4 text-[clamp(2rem,5vw,3.2rem)] leading-none ${
              view === "homepage" ? "border-clay text-ivory" : "border-transparent text-mist/70 hover:text-ivory"
            }`}
          >
            Homepage
          </button>
          <button
            type="button"
            aria-current={view === "upcoming" ? "page" : undefined}
            onClick={() => openView("upcoming")}
            className={`face-display -mb-0.5 border-b-2 pb-4 text-[clamp(2rem,5vw,3.2rem)] leading-none ${
              view === "upcoming" ? "border-clay text-ivory" : "border-transparent text-mist/70 hover:text-ivory"
            }`}
          >
            Upcoming trips
          </button>
          <button
            type="button"
            aria-current={view === "footer" ? "page" : undefined}
            onClick={() => openView("footer")}
            className={`face-display -mb-0.5 border-b-2 pb-4 text-[clamp(2rem,5vw,3.2rem)] leading-none ${
              view === "footer" ? "border-clay text-ivory" : "border-transparent text-mist/70 hover:text-ivory"
            }`}
          >
            Footer
          </button>
        </nav>
        <p className="mt-5 max-w-[52ch] text-mist">{viewNote(view)}</p>
      </div>

      <section hidden={view !== "homepage"} aria-label="Homepage">
        <HomepageEditor sections={data.sections} />
      </section>

      <section hidden={view !== "footer"} aria-label="Footer">
        <FooterEditor footer={data.footer} />
      </section>

      <section hidden={view !== "upcoming"} aria-label="Upcoming trips" className="-mx-[var(--page-gutter)] mt-10">
        {data.trips.map((trip, index) => (
          <div key={trip.id}>
            {index > 0 ? <SectionBreaker /> : null}
            <TripForm trip={trip} isFirst={index === 0} isLast={index === data.trips.length - 1} />
          </div>
        ))}
        {data.trips.length > 0 ? <SectionBreaker /> : null}
        <div className="px-[var(--page-gutter)] py-8">
          <NewTripForm />
        </div>
      </section>
    </div>
  );
}

function storageLine(storage: StorageKind): string {
  if (storage === "remote") return "Saving to the site database.";
  if (storage === "local") return "Saving to the local database on this machine.";
  return "No database is connected. Changes will not save.";
}

function TripForm({ trip, isFirst, isLast }: { trip: Trip; isFirst: boolean; isLast: boolean }) {
  return (
    <TripFields
      creating={false}
      isFirst={isFirst}
      isLast={isLast}
      initial={{
        id: trip.id,
        name: trip.name,
        route: trip.route,
        dates: trip.dates,
        destination: trip.destination,
        summary: trip.summary,
        includedText: trip.included.join("\n"),
        notIncludedText: trip.notIncluded.join("\n"),
        specsText: specsToText(trip.specs),
        stopsText: trip.stops.join("\n"),
        nameAr: trip.nameAr,
        routeAr: trip.routeAr,
        datesAr: trip.datesAr,
        destinationAr: trip.destinationAr,
        summaryAr: trip.summaryAr,
        includedTextAr: trip.includedAr.join("\n"),
        notIncludedTextAr: trip.notIncludedAr.join("\n"),
        specsTextAr: specsToText(trip.specsAr),
        stopsTextAr: trip.stopsAr.join("\n"),
        shadow: trip.shadow,
        shadowReach: trip.shadowReach,
        photos: trip.gallery.map((photo) => ({ src: photo.src, alt: photo.alt })),
      }}
    />
  );
}

function NewTripForm() {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${buttonClass} mt-6`}>
        Add a trip
      </button>
    );
  }
  return (
    <TripFields
      creating
      isFirst
      isLast
      initial={{
        id: "",
        name: "",
        route: "",
        dates: "",
        destination: "",
        summary: "",
        includedText: "",
        notIncludedText: "",
        specsText: "",
        stopsText: "",
        nameAr: "",
        routeAr: "",
        datesAr: "",
        destinationAr: "",
        summaryAr: "",
        includedTextAr: "",
        notIncludedTextAr: "",
        specsTextAr: "",
        stopsTextAr: "",
        shadow: 80,
        shadowReach: 50,
        photos: [],
      }}
      onCreated={() => setOpen(false)}
    />
  );
}

type TripDraft = {
  id: string;
  name: string;
  route: string;
  dates: string;
  destination: string;
  summary: string;
  includedText: string;
  notIncludedText: string;
  specsText: string;
  stopsText: string;
  nameAr: string;
  routeAr: string;
  datesAr: string;
  destinationAr: string;
  summaryAr: string;
  includedTextAr: string;
  notIncludedTextAr: string;
  specsTextAr: string;
  stopsTextAr: string;
  shadow: number;
  shadowReach: number;
  photos: { src: string; alt: string }[];
};

function TripFields({
  creating,
  isFirst,
  isLast,
  initial,
  onCreated,
}: {
  creating: boolean;
  isFirst: boolean;
  isLast: boolean;
  initial: TripDraft;
  onCreated?: () => void;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(creating);
  const [lang, setLang] = useState<"en" | "ar">("en");

  function setField(key: keyof TripDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setStatus("idle");
  }

  function setShade(key: "shadow" | "shadowReach", value: number) {
    setDraft((current) => ({ ...current, [key]: clampShadow(value) }));
    setDirty(true);
    setStatus("idle");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setError(null);
    const id = creating ? draft.id.trim() || slugifyTripId(draft.name) : draft.id;
    try {
      const result = await saveUpcomingTrip({
        data: {
          id,
          name: draft.name,
          route: draft.route,
          dates: draft.dates,
          destination: draft.destination,
          summary: draft.summary,
          includedText: draft.includedText,
          notIncludedText: draft.notIncludedText,
          specsText: draft.specsText,
          stopsText: draft.stopsText,
          nameAr: draft.nameAr,
          routeAr: draft.routeAr,
          datesAr: draft.datesAr,
          destinationAr: draft.destinationAr,
          summaryAr: draft.summaryAr,
          includedTextAr: draft.includedTextAr,
          notIncludedTextAr: draft.notIncludedTextAr,
          specsTextAr: draft.specsTextAr,
          stopsTextAr: draft.stopsTextAr,
          shadow: draft.shadow,
          shadowReach: draft.shadowReach,
          photos: draft.photos.filter((photo) => photo.src),
          creating,
        },
      });
      if (!result.ok) {
        setError(result.error);
        setStatus("error");
        return;
      }
      setStatus("saved");
      setDirty(false);
      await router.invalidate();
      onCreated?.();
    } catch {
      setError("That did not save. Try it once more.");
      setStatus("error");
    }
  }

  const saveLabel =
    status === "saving" ? "Saving" : status === "saved" && !dirty ? "Saved" : creating ? "Add this trip" : "Save";
  const saveClass = dirty
    ? "bg-clay text-navy"
    : status === "saved"
      ? "bg-ivory text-navy"
      : "border border-ivory/30 text-mist";

  return (
    <form id={creating ? "trip-new" : `trip-${draft.id}`} onSubmit={onSubmit} className="border-2 border-ivory">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/40 bg-ocean/45 px-[var(--page-gutter)] py-3">
        <p className="face-mono text-ivory">{creating ? "New trip" : draft.name || "Trip"}</p>
        <div className="ml-auto flex flex-wrap items-center gap-5">
          <button type="submit" disabled={status === "saving"} className={`face-mono px-5 py-2.5 transition-colors disabled:opacity-60 ${saveClass}`}>
            {saveLabel}
          </button>
          <button
            type="button"
            aria-pressed={detailsOpen}
            aria-label={detailsOpen ? "Close trip details" : "Edit trip"}
            onClick={() => setDetailsOpen((open) => !open)}
            className={`grid h-10 w-10 place-items-center transition-colors ${detailsOpen ? "text-clay" : "text-ivory hover:text-sand"}`}
          >
            <IconEdit className="h-5 w-5" />
          </button>
          {creating ? null : (
            <>
              {isFirst ? null : <OrderButton id={draft.id} direction="up" label="Move up" />}
              {isLast ? null : <OrderButton id={draft.id} direction="down" label="Move down" />}
            </>
          )}
        </div>
      </div>

      <div className="bg-navy px-[var(--page-gutter)] py-6">
        <PhotoSet
          layout="strip"
          preview={false}
          photos={draft.photos.filter((photo) => photo.src)}
          max={15}
          onChange={(photos) => {
            setDraft((current) => ({ ...current, photos }));
            setDirty(true);
            setStatus("idle");
          }}
        />
        <div className="mt-6">
          <ShadowDrag level={draft.shadow} onChange={(level) => setShade("shadow", level)} />
          <p className="face-mono mt-3 text-steel">
            Drag the line on the photo up or down to set how high the shade climbs. This is the shade on the trips page.
          </p>
          <div className="relative mt-4 aspect-[16/9] max-w-[720px] overflow-hidden border-[3px] border-ivory bg-ocean">
            {draft.photos[0]?.src ? (
              <img src={draft.photos[0].src} alt="" className="photo-grade absolute inset-0 h-full w-full object-cover" />
            ) : null}
            <NavyWash
              level={draft.shadow}
              reach={draft.shadowReach}
              editing
              onReach={(reach) => setShade("shadowReach", reach)}
            />
            <p className="face-display pointer-events-none absolute bottom-4 start-4 z-10 text-[clamp(1.6rem,4vw,2.6rem)] text-ivory">
              {draft.name}
            </p>
          </div>
        </div>
        <p className="face-mono mt-6 text-steel">English</p>
        <InlineField
          label="Name"
          value={draft.name}
          onChange={(value) => setField("name", value)}
          className="face-display mt-6 w-full text-[clamp(2.1rem,6vw,4.6rem)] text-ivory"
        />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <InlineField
            label="Route"
            value={draft.route}
            onChange={(value) => setField("route", value)}
            className="face-mono w-full text-steel sm:max-w-[36ch]"
          />
          <label className="flex shrink-0 items-center gap-2 text-clay">
            <IconDate className="h-4 w-4 shrink-0" aria-hidden />
            <InlineField
              label="Dates"
              value={draft.dates}
              onChange={(value) => setField("dates", value)}
              fit
              className="face-mono text-clay"
            />
          </label>
        </div>
      </div>

      {detailsOpen ? (
        <div className="border-t border-ivory/30 px-[var(--page-gutter)] py-6">
          {creating ? (
            <label className="flex flex-col gap-1">
              <span className="face-mono text-mist">Id, optional</span>
              <input
                value={draft.id}
                onChange={(event) => setField("id", event.target.value)}
                placeholder="Built from the name if you leave this blank"
                className={fieldClass}
              />
            </label>
          ) : null}
          <div role="group" aria-label="Language of the text you are editing" className="flex w-fit border border-ivory/40">
            {(["en", "ar"] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
                className={`face-mono px-5 py-2.5 transition-colors ${lang === code ? "bg-ivory text-navy" : "text-mist hover:text-ivory"}`}
              >
                {code === "en" ? "English" : "\u0627\u0644\u0639\u0631\u0628\u064a\u0629 (Arabic)"}
              </button>
            ))}
          </div>
          {lang === "en" ? (
          <div>
          <TextField label="Destination" value={draft.destination} onChange={(value) => setField("destination", value)} />
          <TextField
            label="Stops, one name each"
            value={draft.stopsText}
            onChange={(value) => setField("stopsText", value)}
            multiline
          />
          <p className="mt-2 max-w-[52ch] text-[0.95rem] text-mist">
            These appear in the trip's details when a visitor opens it, in this order. Eight names at most.
          </p>
          <TextField label="Summary" value={draft.summary} onChange={(value) => setField("summary", value)} multiline />
          <TextField
            label="Including, one line each"
            value={draft.includedText}
            onChange={(value) => setField("includedText", value)}
            multiline
          />
          <TextField
            label="Not including, one line each"
            value={draft.notIncludedText}
            onChange={(value) => setField("notIncludedText", value)}
            multiline
          />
          <TextField
            label="Facts, as Label | Value"
            value={draft.specsText}
            onChange={(value) => setField("specsText", value)}
            multiline
          />
          </div>
          ) : (
          <div>
            <p className="mt-4 max-w-[52ch] text-[0.95rem] text-mist">
              Type the Arabic yourself. A blank field keeps the English text when Arabic is selected. Photos above are shared.
            </p>
            <TextField label="Name" value={draft.nameAr} onChange={(value) => setField("nameAr", value)} dir="rtl" />
            <TextField label="Route" value={draft.routeAr} onChange={(value) => setField("routeAr", value)} dir="rtl" />
            <TextField label="Dates" value={draft.datesAr} onChange={(value) => setField("datesAr", value)} dir="rtl" />
            <TextField
              label="Destination"
              value={draft.destinationAr}
              onChange={(value) => setField("destinationAr", value)}
              dir="rtl"
            />
            <TextField
              label="Stops, one name each"
              value={draft.stopsTextAr}
              onChange={(value) => setField("stopsTextAr", value)}
              multiline
              dir="rtl"
            />
            <TextField
              label="Summary"
              value={draft.summaryAr}
              onChange={(value) => setField("summaryAr", value)}
              multiline
              dir="rtl"
            />
            <TextField
              label="Including, one line each"
              value={draft.includedTextAr}
              onChange={(value) => setField("includedTextAr", value)}
              multiline
              dir="rtl"
            />
            <TextField
              label="Not including, one line each"
              value={draft.notIncludedTextAr}
              onChange={(value) => setField("notIncludedTextAr", value)}
              multiline
              dir="rtl"
            />
            <TextField
              label="Facts, as Label | Value"
              value={draft.specsTextAr}
              onChange={(value) => setField("specsTextAr", value)}
              multiline
              dir="rtl"
            />
          </div>
          )}
          {error ? (
            <p role="alert" className="mt-6 border-l-2 border-sand pl-4 text-[0.95rem] text-sand">
              {error}
            </p>
          ) : null}
          {creating ? null : <RemoveTrip id={draft.id} name={draft.name} />}
        </div>
      ) : error ? (
        <p role="alert" className="border-l-2 border-sand px-[var(--page-gutter)] py-3 text-[0.95rem] text-sand">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function InlineField({
  label,
  value,
  onChange,
  className,
  fit = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  fit?: boolean;
}) {
  return (
    <input
      aria-label={label}
      value={value}
      placeholder={label}
      onChange={(event) => onChange(event.target.value)}
      style={fit ? { width: `${Math.max(value.length, label.length, 8) + 6}ch` } : undefined}
      className={`block border-0 bg-transparent p-0 outline-none placeholder:text-current placeholder:opacity-35 hover:bg-ivory/10 focus:bg-ivory/10 ${className}`}
    />
  );
}

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  dir,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  dir?: "rtl" | "ltr";
}) {
  return (
    <label className="mt-6 flex flex-col gap-1">
      <span className="face-mono text-mist">{label}</span>
      {multiline ? (
        <textarea
          dir={dir}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className={fieldClass}
        />
      ) : (
        <input dir={dir} value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
      )}
    </label>
  );
}

function OrderButton({
  id,
  direction,
  label,
}: {
  id: string;
  direction: "up" | "down";
  label: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function move() {
    setPending(true);
    try {
      await reorderUpcomingTrip({ data: { id, direction } });
      await router.invalidate();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={move}
      disabled={pending}
      className="face-mono text-mist hover:text-ivory disabled:opacity-30"
    >
      {label}
    </button>
  );
}

function RemoveTrip({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function remove() {
    setPending(true);
    setError(null);
    try {
      const result = await removeUpcomingTrip({ data: { id } });
      if (!result.ok) {
        setError(result.error);
        setPending(false);
        return;
      }
      await router.invalidate();
    } catch {
      setError("That trip was not removed. Try it once more.");
      setPending(false);
    }
  }

  return (
    <div className="mt-8">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={remove} disabled={pending} className="face-mono text-sand">
            {pending ? "Removing" : `Remove ${name}`}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="face-mono text-mist">
            Keep it
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="face-mono text-steel hover:text-sand">
          Remove this trip
        </button>
      )}
      {error ? <p className="mt-3 text-[0.95rem] text-sand">{error}</p> : null}
    </div>
  );
}
