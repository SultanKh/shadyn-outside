import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import IconVisibility from "@material-symbols/svg-400/outlined/visibility.svg?react";
import IconVisibilityOff from "@material-symbols/svg-400/outlined/visibility_off.svg?react";

import {
  loginAdmin,
  logoutAdmin,
  removeUpcomingTrip,
  reorderUpcomingTrip,
  saveUpcomingTrip,
} from "../../lib/api/content.functions";
import { specsToText, type SiteSection, type StorageKind } from "../../lib/content";
import { slugifyTripId, type Trip } from "../../lib/trips";
import { HomepageEditor } from "./homepage-editor";
import { PhotoSet } from "./photo-set";

type AdminData =
  | { signedIn: false }
  | {
      signedIn: true;
      storage: StorageKind;
      sections: SiteSection[];
      trips: Trip[];
    };

const fieldClass =
  "w-full border-b border-mist/30 bg-transparent py-3 text-ivory outline-none transition-colors focus:border-ivory";

const buttonClass =
  "face-mono bg-ivory px-6 py-3 text-navy transition-colors hover:bg-clay disabled:opacity-60";

const sectionCardClass = "border border-mist/45 border-l-[3px] border-l-clay px-5 py-8 sm:px-8";

const sectionTitleClass = "face-display text-[clamp(2rem,4.2vw,2.85rem)] leading-none text-ivory";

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

function AdminEditor({
  data,
}: {
  data: Extract<AdminData, { signedIn: true }>;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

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
          about five. The first photo is the preview.
        </p>
        <p className="face-mono mt-4 text-steel">{storageLine(data.storage)}</p>
      </div>

      <section className="mt-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="face-display border-b-2 border-ivory pb-4 text-[clamp(2.4rem,5.5vw,3.6rem)] text-ivory">
            Homepage
          </h2>
          <p className="mt-5 max-w-[52ch] text-mist">
            Each block is the homepage itself. Click a line to change it. Edit, at the right, uploads the photos.
          </p>
        </div>
        <HomepageEditor sections={data.sections} />
      </section>

      <section className="mx-auto mt-20 max-w-3xl">
        <h2 className="face-display border-b-2 border-ivory pb-4 text-[clamp(2.4rem,5.5vw,3.6rem)] text-ivory">
          Trips
        </h2>
        <p className="mt-5 max-w-[52ch] text-mist">
          These are the departures on the trips page. Each one can hold several photos.
        </p>
        <div className="mt-8 flex flex-col gap-8">
          {data.trips.map((trip, index) => (
            <TripForm
              key={trip.id}
              trip={trip}
              isFirst={index === 0}
              isLast={index === data.trips.length - 1}
            />
          ))}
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
  const [photosOpen, setPhotosOpen] = useState(false);
  return (
    <article id={`trip-${trip.id}`} className={sectionCardClass}>
      <div className="flex items-end justify-between gap-4">
        <h3 className={sectionTitleClass}>{trip.name}</h3>
        <div className="flex items-center gap-4">
          <OrderButton id={trip.id} direction="up" disabled={isFirst} label="Up" />
          <OrderButton id={trip.id} direction="down" disabled={isLast} label="Down" />
          <button type="button" onClick={() => setPhotosOpen((open) => !open)} className="face-mono text-ivory hover:text-sand">
            {photosOpen ? "Close" : "Edit"}
          </button>
        </div>
      </div>
      <p className="face-mono mt-2 text-steel">{trip.id}</p>
      <TripFields
        creating={false}
        photosOpen={photosOpen}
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
          photos: trip.gallery.map((photo) => ({ src: photo.src, alt: photo.alt })),
        }}
      />
      <RemoveTrip id={trip.id} name={trip.name} />
    </article>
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
    <article className={sectionCardClass}>
      <h3 className={sectionTitleClass}>New trip</h3>
      <TripFields
        photosOpen
        creating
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
          photos: [{ src: "", alt: "" }],
        }}
        onCreated={() => setOpen(false)}
      />
    </article>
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
  photos: { src: string; alt: string }[];
};

function TripFields({
  creating,
  photosOpen,
  initial,
  onCreated,
}: {
  creating: boolean;
  photosOpen: boolean;
  initial: TripDraft;
  onCreated?: () => void;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  function setField(key: keyof TripDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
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
          photos: draft.photos,
          creating,
        },
      });
      if (!result.ok) {
        setError(result.error);
        setStatus("error");
        return;
      }
      setStatus("saved");
      await router.invalidate();
      onCreated?.();
    } catch {
      setError("That did not save. Try it once more.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6">
      {photosOpen ? (
        <PhotoSet
          photos={draft.photos}
          max={5}
          onChange={(photos) => {
            setDraft((current) => ({ ...current, photos }));
            setStatus("idle");
          }}
        />
      ) : draft.photos[0] ? (
        <img src={draft.photos[0].src} alt={draft.photos[0].alt} className="mb-6 aspect-[16/10] w-full object-cover" />
      ) : null}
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
      <TextField label="Name" value={draft.name} onChange={(value) => setField("name", value)} />
      <TextField label="Route" value={draft.route} onChange={(value) => setField("route", value)} />
      <TextField label="Dates" value={draft.dates} onChange={(value) => setField("dates", value)} />
      <TextField label="Destination" value={draft.destination} onChange={(value) => setField("destination", value)} />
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

      {error ? (
        <p role="alert" className="mt-6 border-l-2 border-sand pl-4 text-[0.95rem] text-sand">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={status === "saving"} className={`${buttonClass} mt-8`}>
        {status === "saving" ? "Saving" : status === "saved" && !creating ? "Saved" : creating ? "Add this trip" : "Save this trip"}
      </button>
    </form>
  );

}

function TextField({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="mt-6 flex flex-col gap-1">
      <span className="face-mono text-mist">{label}</span>
      {multiline ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} className={fieldClass} />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
      )}
    </label>
  );
}

function OrderButton({
  id,
  direction,
  disabled,
  label,
}: {
  id: string;
  direction: "up" | "down";
  disabled: boolean;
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
      disabled={disabled || pending}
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
