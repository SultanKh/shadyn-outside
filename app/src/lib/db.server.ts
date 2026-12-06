// Turso (libSQL) when TURSO_DATABASE_URL is set. A local SQLite file otherwise,
// and only outside production, so `vite dev` can run the same SQL.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { createClient, type Client, type InValue, type ResultSet } from "@libsql/client";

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

export function isMissingTable(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /no such table/i.test(message);
}
