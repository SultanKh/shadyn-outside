// Turso (libSQL) when TURSO_DATABASE_URL is set. A local SQLite file otherwise,
// and only outside production, so `vite dev` can run the same SQL.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { createClient, type Client, type InValue, type ResultSet } from "@libsql/client";

import { defaultFooter, defaultSections, type FooterField } from "./content";
import tripRequestsSql from "../../migrations/0001_trip_requests.sql?raw";
import siteContentSql from "../../migrations/0002_site_content.sql?raw";
import photosSql from "../../migrations/0003_photos.sql?raw";

const MIGRATIONS = [tripRequestsSql, siteContentSql, photosSql];

export type SqlValue = string | number | null | Uint8Array;

export interface SqlStatement {
  bind(...values: SqlValue[]): SqlStatement;
  run(): Promise<void>;
  all(): Promise<Record<string, unknown>[]>;
  first(): Promise<Record<string, unknown> | null>;
}

export interface SqlDatabase {
  prepare(sql: string): SqlStatement;
}

export type StorageKind = "remote" | "local" | "none";

type Opened = { db: SqlDatabase | null; kind: StorageKind };

let opened: Promise<Opened> | null = null;

export function openDatabase(): Promise<Opened> {
  if (!opened) opened = openOnce();
  return opened;
}

async function openOnce(): Promise<Opened> {
  const url = process.env.TURSO_DATABASE_URL?.trim() ?? "";
  if (url) {
    try {
      const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
      const db = await openRemote(url, authToken);
      await ensureSignupColumns(db);
      await ensureLocaleColumns(db);
      await ensureFooter(db);
      return { db, kind: "remote" };
    } catch (error) {
      console.error(error);
      return { db: null, kind: "none" };
    }
  }

  if (process.env.NODE_ENV === "production") return { db: null, kind: "none" };

  try {
    const db = await openLocalSqlite();
    await ensureSignupColumns(db);
    await ensureLocaleColumns(db);
    await ensureFooter(db);
    return { db, kind: "local" };
  } catch (error) {
    console.error(error);
    return { db: null, kind: "none" };
  }
}

async function openRemote(url: string, authToken: string | undefined): Promise<SqlDatabase> {
  const client = createClient({ url, authToken });
  for (const sql of MIGRATIONS) {
    await client.executeMultiple(sql);
  }
  return wrapLibsql(client);
}

function wrapLibsql(client: Client): SqlDatabase {
  return {
    prepare(sql: string): SqlStatement {
      let values: SqlValue[] = [];
      const api: SqlStatement = {
        bind(...next: SqlValue[]) {
          values = next;
          return api;
        },
        async run() {
          await client.execute({ sql, args: values as InValue[] });
        },
        async all() {
          const result = await client.execute({ sql, args: values as InValue[] });
          return resultRows(result);
        },
        async first() {
          const result = await client.execute({ sql, args: values as InValue[] });
          return resultRows(result)[0] ?? null;
        },
      };
      return api;
    },
  };
}

function resultRows(result: ResultSet): Record<string, unknown>[] {
  return result.rows.map((row) => {
    const record: Record<string, unknown> = {};
    for (const column of result.columns) {
      const value = row[column];
      record[column] = typeof value === "bigint" ? Number(value) : value;
    }
    return record;
  });
}

type SqliteDatabase = {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...params: SqlValue[]): unknown;
    all(...params: SqlValue[]): Record<string, unknown>[];
    get(...params: SqlValue[]): Record<string, unknown> | undefined;
  };
};

async function openLocalSqlite(): Promise<SqlDatabase> {
  const specifier = "node:sqlite";
  const { DatabaseSync } = await import(specifier);
  const file = fileURLToPath(new URL("../../.data/local.sqlite", import.meta.url));
  mkdirSync(dirname(file), { recursive: true });
  const sqlite = new DatabaseSync(file) as SqliteDatabase;
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const sql of MIGRATIONS) sqlite.exec(sql);
  return wrapSqlite(sqlite);
}

function wrapSqlite(db: SqliteDatabase): SqlDatabase {
  return {
    prepare(sql: string): SqlStatement {
      let values: SqlValue[] = [];
      const api: SqlStatement = {
        bind(...next: SqlValue[]) {
          values = next;
          return api;
        },
        async run() {
          db.prepare(sql).run(...values);
        },
        async all() {
          return db.prepare(sql).all(...values);
        },
        async first() {
          return db.prepare(sql).get(...values) ?? null;
        },
      };
      return api;
    },
  };
}

export async function ensureSignupColumns(db: SqlDatabase): Promise<void> {
  try {
    const rows = await db.prepare("PRAGMA table_info(trip_requests)").all();
    const names = new Set(rows.map((row) => String(row.name ?? "")));
    if (!names.has("city")) {
      await db.prepare("ALTER TABLE trip_requests ADD COLUMN city TEXT NOT NULL DEFAULT ''").run();
    }
    if (!names.has("age")) {
      await db.prepare("ALTER TABLE trip_requests ADD COLUMN age TEXT NOT NULL DEFAULT ''").run();
    }
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
  }
}

const sectionArabicColumns = [
  "title_ar",
  "title_secondary_ar",
  "body_ar",
  "kicker_ar",
  "caption_ar",
  "caption_secondary_ar",
  "cta_label_ar",
  "image_alt_ar",
] as const;

const footerColumns: { field: FooterField; column: string }[] = [
  { field: "brand", column: "brand" },
  { field: "tagline", column: "tagline" },
  { field: "tripsLabel", column: "trips_label" },
  { field: "upcomingLabel", column: "upcoming_label" },
  { field: "aboutLabel", column: "about_label" },
  { field: "contactLabel", column: "contact_label" },
  { field: "email", column: "email" },
  { field: "places", column: "places" },
  { field: "cancelIntro", column: "cancel_intro" },
  { field: "cancelLink", column: "cancel_link" },
  { field: "credit", column: "credit" },
];

export async function ensureFooter(db: SqlDatabase): Promise<void> {
  const columns = footerColumns.flatMap(({ column }) => [
    `${column} TEXT NOT NULL DEFAULT ''`,
    `${column}_ar TEXT NOT NULL DEFAULT ''`,
  ]);
  try {
    await db
      .prepare(`CREATE TABLE IF NOT EXISTS site_footer (id TEXT PRIMARY KEY, ${columns.join(", ")})`)
      .run();
    const names = footerColumns.map(({ column }) => column);
    const arabic = footerColumns.map(({ column }) => `${column}_ar`);
    const placeholders = [...names, ...arabic].map(() => "?").join(", ");
    const values = [
      ...footerColumns.map(({ field }) => defaultFooter.en[field]),
      ...footerColumns.map(({ field }) => defaultFooter.ar[field]),
    ];
    await db
      .prepare(
        `INSERT OR IGNORE INTO site_footer (id, ${[...names, ...arabic].join(", ")}) VALUES ('main', ${placeholders})`,
      )
      .bind(...values)
      .run();
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
  }
}

const tripArabicColumns = [
  "name_ar",
  "route_ar",
  "dates_ar",
  "destination_ar",
  "summary_ar",
  "included_ar_json",
  "not_included_ar_json",
  "specs_ar_json",
] as const;

export async function ensureLocaleColumns(db: SqlDatabase): Promise<void> {
  await addColumns(db, "site_sections", sectionArabicColumns);
  await addColumns(db, "section_photos", ["alt_ar"]);
  await addColumns(db, "trips", tripArabicColumns);
  await addColumns(db, "trips", ["stops_json", "stops_ar_json"]);
  await ensureTripShadowColumns(db);
  await seedArabicSections(db);
  await ensureShadowColumn(db);
}

// Trips carry their own shade: degree (0 to 100) and how far up the photo it climbs (0 to 100).
async function ensureTripShadowColumns(db: SqlDatabase) {
  try {
    const rows = await db.prepare("PRAGMA table_info(trips)").all();
    const names = new Set(rows.map((row) => String(row.name ?? "")));
    if (!names.has("shadow")) {
      await db.prepare("ALTER TABLE trips ADD COLUMN shadow INTEGER NOT NULL DEFAULT 80").run();
    }
    if (!names.has("shadow_reach")) {
      await db.prepare("ALTER TABLE trips ADD COLUMN shadow_reach INTEGER NOT NULL DEFAULT 50").run();
    }
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
  }
}

async function ensureShadowColumn(db: SqlDatabase) {
  try {
    const rows = await db.prepare("PRAGMA table_info(site_sections)").all();
    const names = new Set(rows.map((row) => String(row.name ?? "")));
    if (!names.has("shadow")) {
      await db.prepare("ALTER TABLE site_sections ADD COLUMN shadow INTEGER NOT NULL DEFAULT 0").run();
    }
    const seeded = await db
      .prepare("SELECT id FROM content_seed WHERE id = ?")
      .bind("section-shadow-v1")
      .first();
    if (!seeded) {
      for (const section of defaultSections) {
        if (section.shadow === 0) continue;
        await db
          .prepare("UPDATE site_sections SET shadow = ? WHERE id = ? AND shadow = 0")
          .bind(section.shadow, section.id)
          .run();
      }
      await db.prepare("INSERT OR IGNORE INTO content_seed (id) VALUES (?)").bind("section-shadow-v1").run();
    }
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
  }
  await seedShadowReach(db);
}

async function seedShadowReach(db: SqlDatabase) {
  const rows = await db.prepare("PRAGMA table_info(site_sections)").all();
  const names = new Set(rows.map((row) => String(row.name ?? "")));
  if (!names.has("shadow_reach")) {
    await db.prepare("ALTER TABLE site_sections ADD COLUMN shadow_reach INTEGER NOT NULL DEFAULT 0").run();
  }
  const seeded = await db
    .prepare("SELECT id FROM content_seed WHERE id = ?")
    .bind("section-shadow-reach-v1")
    .first();
  if (seeded) return;
  for (const section of defaultSections) {
    await db
      .prepare("UPDATE site_sections SET shadow_reach = ? WHERE id = ? AND shadow_reach = 0")
      .bind(section.shadowReach, section.id)
      .run();
  }
  await db.prepare("INSERT OR IGNORE INTO content_seed (id) VALUES (?)").bind("section-shadow-reach-v1").run();
}

async function addColumns(
  db: SqlDatabase,
  table: "site_sections" | "section_photos" | "trips",
  columns: readonly string[],
) {
  try {
    const rows = await db.prepare(`PRAGMA table_info(${table})`).all();
    const names = new Set(rows.map((row) => String(row.name ?? "")));
    for (const column of columns) {
      if (names.has(column)) continue;
      await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} TEXT NOT NULL DEFAULT ''`).run();
    }
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
  }
}

async function seedArabicSections(db: SqlDatabase) {
  try {
    const seeded = await db
      .prepare("SELECT id FROM content_seed WHERE id = ?")
      .bind("site-content-ar-v2")
      .first();
    if (seeded) return;
    for (const section of defaultSections) {
      await db
        .prepare(
          `UPDATE site_sections SET
             title_ar = CASE
               WHEN title <> ? AND title_ar = ? THEN ''
               WHEN title_ar = '' AND title = ? THEN ?
               ELSE title_ar
             END,
             title_secondary_ar = CASE
               WHEN title_secondary <> ? AND title_secondary_ar = ? THEN ''
               WHEN title_secondary_ar = '' AND title_secondary = ? THEN ?
               ELSE title_secondary_ar
             END,
             body_ar = CASE
               WHEN body <> ? AND body_ar = ? THEN ''
               WHEN body_ar = '' AND body = ? THEN ?
               ELSE body_ar
             END,
             kicker_ar = CASE
               WHEN kicker <> ? AND kicker_ar = ? THEN ''
               WHEN kicker_ar = '' AND kicker = ? THEN ?
               ELSE kicker_ar
             END,
             caption_ar = CASE
               WHEN caption <> ? AND caption_ar = ? THEN ''
               WHEN caption_ar = '' AND caption = ? THEN ?
               ELSE caption_ar
             END,
             caption_secondary_ar = CASE
               WHEN caption_secondary <> ? AND caption_secondary_ar = ? THEN ''
               WHEN caption_secondary_ar = '' AND caption_secondary = ? THEN ?
               ELSE caption_secondary_ar
             END,
             cta_label_ar = CASE
               WHEN cta_label <> ? AND cta_label_ar = ? THEN ''
               WHEN cta_label_ar = '' AND cta_label = ? THEN ?
               ELSE cta_label_ar
             END,
             image_alt_ar = CASE
               WHEN image_alt <> ? AND image_alt_ar = ? THEN ''
               WHEN image_alt_ar = '' AND image_alt = ? THEN ?
               ELSE image_alt_ar
             END
           WHERE id = ?`,
        )
        .bind(
          section.title, section.titleAr, section.title, section.titleAr,
          section.titleSecondary, section.titleSecondaryAr, section.titleSecondary, section.titleSecondaryAr,
          section.body, section.bodyAr, section.body, section.bodyAr,
          section.kicker, section.kickerAr, section.kicker, section.kickerAr,
          section.caption, section.captionAr, section.caption, section.captionAr,
          section.captionSecondary, section.captionSecondaryAr, section.captionSecondary, section.captionSecondaryAr,
          section.ctaLabel, section.ctaLabelAr, section.ctaLabel, section.ctaLabelAr,
          section.imageAlt, section.imageAltAr, section.imageAlt, section.imageAltAr,
          section.id,
        )
        .run();
    }
    await db.prepare("INSERT OR IGNORE INTO content_seed (id) VALUES (?)").bind("site-content-ar-v2").run();
  } catch (error) {
    if (!isMissingTable(error)) console.error(error);
  }
}

export function isMissingTable(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /no such table/i.test(message);
}
