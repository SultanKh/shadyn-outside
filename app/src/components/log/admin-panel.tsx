import { useState } from "react";
import { useRouter } from "@tanstack/react-router";

import {
  loginAdmin,
  logoutAdmin,
  removeUpcomingTrip,
  reorderUpcomingTrip,
  saveHomepageSection,
  saveUpcomingTrip,
} from "../../lib/api/content.functions";
import {
  safeAssetUrl,
  specsToText,
  type SectionId,
  type SiteSection,
  type StorageKind,
} from "../../lib/content";
import { slugifyTripId, type Trip } from "../../lib/trips";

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

export function AdminPanel({ data }: { data: AdminData }) {
  if (!data.signedIn) return <AdminLogin />;
  return <AdminEditor data={data} />;
}

function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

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
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={fieldClass}
          />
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
        Photos are links. Use a path already on the site, such as /assets/gallery/patagonia-1.jpg, or an
        https address. This page cannot upload a file.
      </p>
      <p className="face-mono mt-4 text-steel">{storageLine(data.storage)}</p>

      <section className="mt-16">
        <h2 className="face-display text-[clamp(1.8rem,4vw,2.8rem)] text-ivory">Homepage</h2>
        <div className="mt-8">
          {data.sections.map((section) => (
            <SectionForm key={section.id} section={section} />
          ))}
        </div>
      </section>

      <section className="mt-20">
        <h2 className="face-display text-[clamp(1.8rem,4vw,2.8rem)] text-ivory">Trips</h2>
        <p className="mt-4 max-w-[52ch] text-mist">
          These are the departures on the trips page. Each one can hold several photos.
        </p>
        <div className="mt-8">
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

const sectionFields: Record<
  SectionId,
  { key: keyof SiteSection; label: string; multiline?: boolean }[]
> = {
  hero: [
    { key: "title", label: "Title, first line" },
    { key: "titleSecondary", label: "Title, second line" },
    { key: "body", label: "Line under the title", multiline: true },
    { key: "ctaLabel", label: "Link text" },
    { key: "ctaHref", label: "Link path" },
    { key: "imageUrl", label: "Still photo" },
    { key: "imageAlt", label: "Photo description" },
    { key: "videoUrl", label: "Film loop" },
  ],
  unique: [
    { key: "title", label: "Title" },
    { key: "body", label: "Text", multiline: true },
    { key: "imageUrl", label: "Photo" },
    { key: "imageAlt", label: "Photo description" },
  ],
  guide: [
    { key: "title", label: "Title" },
    { key: "body", label: "Caption", multiline: true },
    { key: "imageUrl", label: "Photo" },
    { key: "imageAlt", label: "Photo description" },
  ],
  memories: [
    { key: "title", label: "Title" },
    { key: "kicker", label: "Note beside the title" },
    { key: "imageUrl", label: "Photo" },
    { key: "imageAlt", label: "Photo description" },
    { key: "caption", label: "Caption" },
    { key: "captionSecondary", label: "Caption, second line" },
  ],
  upcoming: [
    { key: "title", label: "Title" },
    { key: "kicker", label: "Line under the title" },
    { key: "ctaLabel", label: "Button text" },
    { key: "ctaHref", label: "Button path" },
    { key: "imageUrl", label: "Photo, optional" },
    { key: "imageAlt", label: "Photo description" },
  ],
};

function SectionForm({ section }: { section: SiteSection }) {
  const router = useRouter();
  const [draft, setDraft] = useState(section);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const preview = safeAssetUrl(draft.imageUrl);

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
          ctaHref: draft.ctaHref,
          imageUrl: draft.imageUrl,
          imageAlt: draft.imageAlt,
          videoUrl: draft.videoUrl,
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
    <form onSubmit={onSubmit} id={`section-${section.id}`} className="hairline py-10">
      <h3 className="face-mono text-mist">{section.label}</h3>
      {sectionFields[section.id].map((field) => (
        <label key={field.key} className="mt-6 flex flex-col gap-1">
          <span className="face-mono text-mist">{field.label}</span>
          {field.multiline ? (
            <textarea
              value={String(draft[field.key] ?? "")}
              onChange={(event) => {
                setStatus("idle");
                setDraft((current) => ({ ...current, [field.key]: event.target.value }));
              }}
              rows={4}
              className={fieldClass}
            />
          ) : (
            <input
              value={String(draft[field.key] ?? "")}
              onChange={(event) => {
                setStatus("idle");
                setDraft((current) => ({ ...current, [field.key]: event.target.value }));
              }}
              className={fieldClass}
            />
          )}
        </label>
      ))}
      {preview ? (
        <img src={preview} alt={draft.imageAlt} className="mt-6 max-h-48 w-full object-cover" />
      ) : null}
      {error ? (
        <p role="alert" className="mt-6 border-l-2 border-sand pl-4 text-[0.95rem] text-sand">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={status === "saving"} className={`${buttonClass} mt-8`}>
        {status === "saving" ? "Saving" : status === "saved" ? "Saved" : "Save this section"}
      </button>
    </form>
  );
}

function TripForm({ trip, isFirst, isLast }: { trip: Trip; isFirst: boolean; isLast: boolean }) {
  return (
    <article id={`trip-${trip.id}`} className="hairline py-10">
      <div className="flex items-center justify-between gap-4">
        <h3 className="face-display text-[1.8rem] text-ivory">{trip.name}</h3>
        <div className="flex gap-4">
          <OrderButton id={trip.id} direction="up" disabled={isFirst} label="Up" />
          <OrderButton id={trip.id} direction="down" disabled={isLast} label="Down" />
        </div>
      </div>
      <p className="face-mono mt-2 text-steel">{trip.id}</p>
      <TripFields
        creating={false}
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
    <article className="hairline py-10">
      <h3 className="face-display text-[1.8rem] text-ivory">New trip</h3>
      <TripFields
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
  initial,
  onCreated,
}: {
  creating: boolean;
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

      <div className="mt-8">
        <p className="face-mono text-mist">Photos</p>
        {draft.photos.map((photo, index) => {
          const preview = safeAssetUrl(photo.src);
          return (
            <div key={index} className="mt-4 border-t border-mist/15 pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="face-mono text-steel">{String(index + 1).padStart(2, "0")}</span>
                <span className="flex gap-4">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => movePhoto(index, -1)}
                    className="face-mono text-mist hover:text-ivory disabled:opacity-30"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    disabled={index === draft.photos.length - 1}
                    onClick={() => movePhoto(index, 1)}
                    className="face-mono text-mist hover:text-ivory disabled:opacity-30"
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        photos: current.photos.filter((_, photoIndex) => photoIndex !== index),
                      }))
                    }
                    className="face-mono text-sand"
                  >
                    Remove
                  </button>
                </span>
              </div>
              <label className="mt-3 flex flex-col gap-1">
                <span className="face-mono text-mist">Photo link</span>
                <input
                  value={photo.src}
                  onChange={(event) => updatePhoto(index, "src", event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="mt-3 flex flex-col gap-1">
                <span className="face-mono text-mist">What is in this photo</span>
                <input
                  value={photo.alt}
                  onChange={(event) => updatePhoto(index, "alt", event.target.value)}
                  className={fieldClass}
                />
              </label>
              {preview ? (
                <img src={preview} alt={photo.alt} className="mt-4 max-h-40 w-full object-cover" />
              ) : null}
            </div>
          );
        })}
        <button
          type="button"
          disabled={draft.photos.length >= 12}
          onClick={() => setDraft((current) => ({ ...current, photos: [...current.photos, { src: "", alt: "" }] }))}
          className="face-mono mt-4 text-ivory disabled:opacity-40"
        >
          Add a photo
        </button>
      </div>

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

  function updatePhoto(index: number, key: "src" | "alt", value: string) {
    setDraft((current) => ({
      ...current,
      photos: current.photos.map((photo, photoIndex) =>
        photoIndex === index ? { ...photo, [key]: value } : photo,
      ),
    }));
    setStatus("idle");
  }

  function movePhoto(index: number, direction: -1 | 1) {
    setDraft((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.photos.length) return current;
      const photos = current.photos.slice();
      const [item] = photos.splice(index, 1);
      photos.splice(target, 0, item);
      return { ...current, photos };
    });
    setStatus("idle");
  }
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
