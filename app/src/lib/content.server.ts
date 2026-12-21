import {
  clampShadow,
  defaultFooter,
  defaultSections,
  footerFields,
  linesFromText,
  safeAssetUrl,
  sectionIds,
  specsFromText,
  type FooterCopy,
  type FooterField,
  type FooterInput,
  type SectionId,
  type SectionInput,
  type SiteFooterContent,
  type SiteSection,
  type StorageKind,
  type TripInput,
  stopsFromText,
} from "./content";
import { isMissingTable, openDatabase, type SqlDatabase } from "./db.server";
import { tripIdPattern, trips as defaultTrips, type Trip, slugifyTripId } from "./trips";

const MISSING = "Apply migration 0002_site_content.sql before saving.";
const OFFLINE = "The database is not connected.";

export async function readSections(): Promise<SiteSection[]> {
  const { db } = await openDatabase();
  if (!db) return defaultSections;
  try {
    const rows = await db
      .prepare(
        `SELECT id, sort_order, label, title, title_secondary, body, kicker, caption,
                caption_secondary, cta_label, cta_href, image_url, image_alt, video_url,
                title_ar, title_secondary_ar, body_ar, kicker_ar, caption_ar,
                caption_secondary_ar, cta_label_ar, image_alt_ar, shadow, shadow_reach
         FROM site_sections
         ORDER BY sort_order ASC`,
      )
      .all();
    const stored = rows
      .map(sectionFromRow)
      .filter((section): section is SiteSection => section !== null);
    const photos = await readSectionPhotos(db);
    const byId = new Map(stored.map((section) => [section.id, section]));
    return defaultSections.map((fallback) => {
      const section = byId.get(fallback.id) ?? fallback;
      const extra = photos.get(section.id);
      return extra && extra.length ? { ...section, photos: extra } : section;
    });
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
    return defaultSections;
  }
}

export async function readTrips(): Promise<Trip[]> {
  const { db } = await openDatabase();
  if (!db) return defaultTrips;
  try {
    const rows = await db
      .prepare(
        `SELECT id, sort_order, name, route, dates, destination, summary,
                included_json, not_included_json, specs_json, stops_json,
                name_ar, route_ar, dates_ar, destination_ar, summary_ar,
                included_ar_json, not_included_ar_json, specs_ar_json, stops_ar_json,
                shadow, shadow_reach
         FROM trips
         ORDER BY sort_order ASC, name ASC`,
      )
      .all();
    const photos = await db
      .prepare(
        `SELECT trip_id, sort_order, src, alt
         FROM trip_photos
         ORDER BY trip_id ASC, sort_order ASC, id ASC`,
      )
      .all();
    const gallery = new Map<string, { src: string; alt: string }[]>();
    for (const photo of photos) {
      const tripId = text(photo, "trip_id");
      const list = gallery.get(tripId) ?? [];
      list.push({ src: text(photo, "src"), alt: text(photo, "alt") });
      gallery.set(tripId, list);
    }
    return rows.map((row) => tripFromRow(row, gallery.get(text(row, "id")) ?? []));
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
    return defaultTrips;
  }
}

const footerColumnByField: Record<FooterField, string> = {
  brand: "brand",
  tagline: "tagline",
  tripsLabel: "trips_label",
  upcomingLabel: "upcoming_label",
  aboutLabel: "about_label",
  contactLabel: "contact_label",
  email: "email",
  places: "places",
  cancelIntro: "cancel_intro",
  cancelLink: "cancel_link",
  credit: "credit",
};

export async function readFooter(): Promise<SiteFooterContent> {
  const { db } = await openDatabase();
  if (!db) return defaultFooter;
  try {
    const row = await db.prepare("SELECT * FROM site_footer WHERE id = 'main'").first();
    if (!row) return defaultFooter;
    return {
      en: footerCopyFromRow(row, ""),
      ar: footerCopyFromRow(row, "_ar"),
    };
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
    return defaultFooter;
  }
}

export async function saveFooter(
  input: FooterInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { db } = await openDatabase();
  if (!db) return { ok: false, error: OFFLINE };
  const columns = footerFields.flatMap((field) => [footerColumnByField[field], `${footerColumnByField[field]}_ar`]);
  const values = footerFields.flatMap((field) => [input.en[field].trim(), input.ar[field].trim()]);
  try {
    await db
      .prepare(
        `INSERT INTO site_footer (id, ${columns.join(", ")}) VALUES ('main', ${columns.map(() => "?").join(", ")})
         ON CONFLICT(id) DO UPDATE SET ${columns.map((column) => `${column} = excluded.${column}`).join(", ")}`,
      )
      .bind(...values)
      .run();
    return { ok: true };
  } catch (error) {
    if (isMissingTable(error)) return { ok: false, error: MISSING };
    console.error(error);
    return { ok: false, error: "That did not save. Try it once more." };
  }
}

function footerCopyFromRow(row: Record<string, unknown>, suffix: "" | "_ar"): FooterCopy {
  const copy = { ...defaultFooter.en };
  for (const field of footerFields) {
    const stored = text(row, `${footerColumnByField[field]}${suffix}`);
    copy[field] = stored;
  }
  return copy;
}

export async function databaseKind(): Promise<StorageKind> {
  const { kind } = await openDatabase();
  return kind;
}

export async function assertTripChoice(tripId: string): Promise<"ok" | "unknown" | "offline"> {
  if (tripId === "either") {
    const { db } = await openDatabase();
    return db ? "ok" : "offline";
  }
  if (!tripIdPattern.test(tripId) || tripId.length > 40) return "unknown";
  const { db } = await openDatabase();
  if (!db) return "offline";
  try {
    const row = await db.prepare("SELECT id FROM trips WHERE id = ?").bind(tripId).first();
    if (row) return "ok";
    return "unknown";
  } catch (error) {
    if (isMissingTable(error) && defaultTrips.some((trip) => trip.id === tripId)) return "ok";
    return "unknown";
  }
}

export async function saveSection(
  input: SectionInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { db } = await openDatabase();
  if (!db) return { ok: false, error: OFFLINE };

  const videoUrl = safeAssetUrl(input.videoUrl);
  const ctaHref = safeAssetUrl(input.ctaHref);
  const photos = normalizePhotos(input.photos, input.id === "hero" || input.id === "about" ? 1 : 3);
  if (photos === null || videoUrl === null || ctaHref === null) {
    return { ok: false, error: "Use a site path such as /assets/photo.jpg, or an https link." };
  }
  const imageUrl = photos[0]?.src ?? "";
  const imageAlt = photos[0]?.alt ?? input.imageAlt.trim();
  const imageAltAr = photos[0]?.altAr?.trim() || input.imageAltAr.trim();

  const fallback = defaultSections.find((section) => section.id === input.id);
  if (!fallback) return { ok: false, error: "That section is not on the homepage." };

  try {
    await db
      .prepare(
        `INSERT INTO site_sections (
           id, sort_order, label, title, title_secondary, body, kicker, caption, caption_secondary,
           cta_label, cta_href, image_url, image_alt, video_url,
           title_ar, title_secondary_ar, body_ar, kicker_ar, caption_ar, caption_secondary_ar,
           cta_label_ar, image_alt_ar, shadow, shadow_reach
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           title_secondary = excluded.title_secondary,
           body = excluded.body,
           kicker = excluded.kicker,
           caption = excluded.caption,
           caption_secondary = excluded.caption_secondary,
           cta_label = excluded.cta_label,
           cta_href = excluded.cta_href,
           image_url = excluded.image_url,
           image_alt = excluded.image_alt,
           video_url = excluded.video_url,
           title_ar = excluded.title_ar,
           title_secondary_ar = excluded.title_secondary_ar,
           body_ar = excluded.body_ar,
           kicker_ar = excluded.kicker_ar,
           caption_ar = excluded.caption_ar,
           caption_secondary_ar = excluded.caption_secondary_ar,
           cta_label_ar = excluded.cta_label_ar,
           image_alt_ar = excluded.image_alt_ar,
           shadow = excluded.shadow,
           shadow_reach = excluded.shadow_reach`,
      )
      .bind(
        input.id,
        fallback.sortOrder,
        fallback.label,
        input.title.trim(),
        input.titleSecondary.trim(),
        input.body.trim(),
        input.kicker.trim(),
        input.caption.trim(),
        input.captionSecondary.trim(),
        input.ctaLabel.trim(),
        ctaHref,
        imageUrl,
        imageAlt,
        videoUrl,
        input.titleAr.trim(),
        input.titleSecondaryAr.trim(),
        input.bodyAr.trim(),
        input.kickerAr.trim(),
        input.captionAr.trim(),
        input.captionSecondaryAr.trim(),
        input.ctaLabelAr.trim(),
        imageAltAr,
        input.shadow,
        input.shadowReach,
      )
      .run();
    await db.prepare("DELETE FROM section_photos WHERE section_id = ?").bind(input.id).run();
    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];
      await db
        .prepare("INSERT INTO section_photos (section_id, sort_order, src, alt, alt_ar) VALUES (?, ?, ?, ?, ?)")
        .bind(input.id, index, photo.src, photo.alt, photo.altAr)
        .run();
    }
    return { ok: true };
  } catch (error) {
    if (isMissingTable(error)) return { ok: false, error: MISSING };
    console.error(error);
    return { ok: false, error: "That did not save. Try it once more." };
  }
}

export async function saveTrip(input: TripInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const { db } = await openDatabase();
  if (!db) return { ok: false, error: OFFLINE };

  const name = input.name.trim();
  const route = input.route.trim();
  const dates = input.dates.trim();
  const destination = input.destination.trim();
  const summary = input.summary.trim();
  if (!name || !route || !dates || !destination || !summary) {
    return { ok: false, error: "Name, route, dates, destination and the summary are required." };
  }

  const id = (input.creating ? input.id.trim() || slugifyTripId(name) : input.id.trim()).toLowerCase();
  if (id === "either") return { ok: false, error: "That id is reserved." };
  if (!tripIdPattern.test(id)) {
    return { ok: false, error: "Use a short id made of lowercase letters, numbers and dashes." };
  }

  const included = linesFromText(input.includedText);
  const notIncluded = linesFromText(input.notIncludedText);
  const includedAr = linesFromText(input.includedTextAr);
  const notIncludedAr = linesFromText(input.notIncludedTextAr);
  if (
    included.some((line) => line.length > 160) ||
    notIncluded.some((line) => line.length > 160) ||
    includedAr.some((line) => line.length > 160) ||
    notIncludedAr.some((line) => line.length > 160)
  ) {
    return { ok: false, error: "Keep each included line under 160 characters." };
  }
  const specs = specsFromText(input.specsText);
  if (!specs) return { ok: false, error: "Write each fact as Label | Value." };
  const specsAr = specsFromText(input.specsTextAr);
  if (!specsAr) return { ok: false, error: "Write each Arabic fact as Label | Value." };
  const parsedStops = stopsFromText(input.stopsText);
  const parsedStopsAr = stopsFromText(input.stopsTextAr);
  if (!parsedStops.ok || !parsedStopsAr.ok) {
    return { ok: false, error: "Keep the stop list to eight names, each under 40 characters." };
  }

  const photos = normalizePhotos(input.photos, 15);
  if (photos === null) {
    return { ok: false, error: "Use a site path such as /assets/photo.jpg, or an https link." };
  }

  try {
    const existing = await db.prepare("SELECT id, sort_order FROM trips WHERE id = ?").bind(id).first();
    if (input.creating && existing) return { ok: false, error: "A trip already uses that id." };
    if (!input.creating && !existing) return { ok: false, error: "That trip is no longer on the list." };

    let sortOrder = existing ? numberValue(existing, "sort_order") : 0;
    if (!existing) {
      const maxRow = await db.prepare("SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM trips").first();
      sortOrder = (maxRow ? numberValue(maxRow, "max_order") : -1) + 1;
    }

    await db
      .prepare(
        `INSERT INTO trips (
           id, sort_order, name, route, dates, destination, summary, included_json, not_included_json, specs_json, stops_json,
           name_ar, route_ar, dates_ar, destination_ar, summary_ar,
           included_ar_json, not_included_ar_json, specs_ar_json, stops_ar_json,
           shadow, shadow_reach
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           route = excluded.route,
           dates = excluded.dates,
           destination = excluded.destination,
           summary = excluded.summary,
           included_json = excluded.included_json,
           not_included_json = excluded.not_included_json,
           specs_json = excluded.specs_json,
           stops_json = excluded.stops_json,
           name_ar = excluded.name_ar,
           route_ar = excluded.route_ar,
           dates_ar = excluded.dates_ar,
           destination_ar = excluded.destination_ar,
           summary_ar = excluded.summary_ar,
           included_ar_json = excluded.included_ar_json,
           not_included_ar_json = excluded.not_included_ar_json,
           specs_ar_json = excluded.specs_ar_json,
           stops_ar_json = excluded.stops_ar_json,
           shadow = excluded.shadow,
           shadow_reach = excluded.shadow_reach`,
      )
      .bind(
        id,
        sortOrder,
        name,
        route,
        dates,
        destination,
        summary,
        JSON.stringify(included),
        JSON.stringify(notIncluded),
        JSON.stringify(specs),
        JSON.stringify(parsedStops.stops),
        input.nameAr.trim(),
        input.routeAr.trim(),
        input.datesAr.trim(),
        input.destinationAr.trim(),
        input.summaryAr.trim(),
        JSON.stringify(includedAr),
        JSON.stringify(notIncludedAr),
        JSON.stringify(specsAr),
        JSON.stringify(parsedStopsAr.stops),
        clampShadow(input.shadow),
        clampShadow(input.shadowReach),
      )
      .run();

    await db.prepare("DELETE FROM trip_photos WHERE trip_id = ?").bind(id).run();
    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];
      await db
        .prepare("INSERT INTO trip_photos (trip_id, sort_order, src, alt) VALUES (?, ?, ?, ?)")
        .bind(id, index, photo.src, photo.alt)
        .run();
    }
    return { ok: true };
  } catch (error) {
    if (isMissingTable(error)) return { ok: false, error: MISSING };
    console.error(error);
    return { ok: false, error: "That did not save. Try it once more." };
  }
}

export async function deleteTrip(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { db } = await openDatabase();
  if (!db) return { ok: false, error: OFFLINE };
  if (!tripIdPattern.test(id)) return { ok: false, error: "That trip is not on the list." };
  try {
    await db.prepare("DELETE FROM trip_photos WHERE trip_id = ?").bind(id).run();
    await db.prepare("DELETE FROM trips WHERE id = ?").bind(id).run();
    return { ok: true };
  } catch (error) {
    if (isMissingTable(error)) return { ok: false, error: MISSING };
    console.error(error);
    return { ok: false, error: "That trip was not removed. Try it once more." };
  }
}

export async function moveTrip(
  id: string,
  direction: "up" | "down",
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { db } = await openDatabase();
  if (!db) return { ok: false, error: OFFLINE };
  try {
    const rows = await db
      .prepare("SELECT id FROM trips ORDER BY sort_order ASC, name ASC")
      .all();
    const ids = rows.map((row) => text(row, "id"));
    const index = ids.indexOf(id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return { ok: true };
    const next = ids.slice();
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    for (let order = 0; order < next.length; order += 1) {
      await db.prepare("UPDATE trips SET sort_order = ? WHERE id = ?").bind(order, next[order]).run();
    }
    return { ok: true };
  } catch (error) {
    if (isMissingTable(error)) return { ok: false, error: MISSING };
    console.error(error);
    return { ok: false, error: "The order did not change. Try it once more." };
  }
}

export async function requireDatabase(): Promise<SqlDatabase | null> {
  const { db } = await openDatabase();
  return db;
}

async function readSectionPhotos(db: SqlDatabase): Promise<Map<SectionId, { src: string; alt: string; altAr: string }[]>> {
  const grouped = new Map<SectionId, { src: string; alt: string; altAr: string }[]>();
  try {
    const rows = await db
      .prepare(
        `SELECT section_id, src, alt, alt_ar
         FROM section_photos
         ORDER BY section_id ASC, sort_order ASC, id ASC`,
      )
      .all();
    for (const row of rows) {
      const id = text(row, "section_id");
      if (!sectionIds.includes(id as SectionId)) continue;
      const src = text(row, "src");
      if (!src) continue;
      const list = grouped.get(id as SectionId) ?? [];
      list.push({ src, alt: text(row, "alt"), altAr: text(row, "alt_ar") });
      grouped.set(id as SectionId, list);
    }
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
  }
  return grouped;
}

function normalizePhotos(
  list: { src: string; alt: string; altAr?: string }[],
  max: number,
): { src: string; alt: string; altAr: string }[] | null {
  const photos: { src: string; alt: string; altAr: string }[] = [];
  for (const photo of list) {
    const raw = photo.src.trim();
    if (!raw && !photo.alt.trim() && !(photo.altAr ?? "").trim()) continue;
    const src = safeAssetUrl(raw);
    if (!src) return null;
    photos.push({ src, alt: photo.alt.trim() || "Photo", altAr: (photo.altAr ?? "").trim() });
    if (photos.length >= max) break;
  }
  return photos;
}

function sectionFromRow(row: Record<string, unknown>): SiteSection | null {
  const id = text(row, "id");
  if (!sectionIds.includes(id as SectionId)) return null;
  return {
    id: id as SectionId,
    sortOrder: numberValue(row, "sort_order"),
    label: text(row, "label"),
    title: text(row, "title"),
    titleSecondary: text(row, "title_secondary"),
    body: text(row, "body"),
    kicker: text(row, "kicker"),
    caption: text(row, "caption"),
    captionSecondary: text(row, "caption_secondary"),
    ctaLabel: text(row, "cta_label"),
    ctaHref: text(row, "cta_href"),
    imageUrl: text(row, "image_url"),
    imageAlt: text(row, "image_alt"),
    videoUrl: text(row, "video_url"),
    titleAr: text(row, "title_ar"),
    titleSecondaryAr: text(row, "title_secondary_ar"),
    bodyAr: text(row, "body_ar"),
    kickerAr: text(row, "kicker_ar"),
    captionAr: text(row, "caption_ar"),
    captionSecondaryAr: text(row, "caption_secondary_ar"),
    ctaLabelAr: text(row, "cta_label_ar"),
    imageAltAr: text(row, "image_alt_ar"),
    shadow: clampShadow(numberValue(row, "shadow")),
    shadowReach: clampShadow(numberValue(row, "shadow_reach")),
  };
}

function tripFromRow(row: Record<string, unknown>, gallery: { src: string; alt: string }[]): Trip {
  return {
    id: text(row, "id"),
    name: text(row, "name"),
    route: text(row, "route"),
    dates: text(row, "dates"),
    destination: text(row, "destination"),
    summary: text(row, "summary"),
    included: stringList(row, "included_json"),
    notIncluded: stringList(row, "not_included_json"),
    specs: specList(row, "specs_json"),
    stops: stringList(row, "stops_json"),
    gallery,
    nameAr: text(row, "name_ar"),
    routeAr: text(row, "route_ar"),
    datesAr: text(row, "dates_ar"),
    destinationAr: text(row, "destination_ar"),
    summaryAr: text(row, "summary_ar"),
    includedAr: stringList(row, "included_ar_json"),
    notIncludedAr: stringList(row, "not_included_ar_json"),
    specsAr: specList(row, "specs_ar_json"),
    stopsAr: stringList(row, "stops_ar_json"),
    shadow: clampShadow(numberValue(row, "shadow")),
    shadowReach: clampShadow(numberValue(row, "shadow_reach")),
  };
}

function stringList(row: Record<string, unknown>, key: string): string[] {
  try {
    const parsed = JSON.parse(text(row, key));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function specList(row: Record<string, unknown>, key: string): { label: string; value: string }[] {
  try {
    const parsed = JSON.parse(text(row, key));
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const record = item as Record<string, unknown>;
      const label = text(record, "label");
      const value = text(record, "value");
      return label && value ? [{ label, value }] : [];
    });
  } catch {
    return [];
  }
}

function text(row: Record<string, unknown>, key: string): string {
  const value = row[key];
  if (typeof value === "string") return value;
  if (value == null) return "";
  return String(value);
}

function numberValue(row: Record<string, unknown>, key: string): number {
  const value = row[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}
