import { randomBytes } from "node:crypto";

import { isCurrentAdmin } from "./admin-auth.server";
import { openDatabase } from "./db.server";

const MAX_BYTES = 1_800_000;

export async function storeAdminImage(
  dataBase64: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!(await isCurrentAdmin())) return { ok: false, error: "Sign in first." };
  const bytes = decodeImage(dataBase64);
  if (!bytes) return { ok: false, error: "That file is not a photo." };
  if (bytes.byteLength > MAX_BYTES) return { ok: false, error: "That photo is too large. Try a smaller one." };
  const mime = sniffImage(bytes);
  if (!mime) return { ok: false, error: "Use a jpeg, png, or webp photo." };

  const { db } = await openDatabase();
  if (!db) return { ok: false, error: "The database is not connected." };

  const id = randomBytes(16).toString("hex");
  try {
    await db.prepare("INSERT INTO media (id, mime, bytes) VALUES (?, ?, ?)").bind(id, mime, bytes).run();
  } catch (error) {
    console.error(error);
    return { ok: false, error: "That photo did not save. Try it once more." };
  }
  return { ok: true, url: `/media/${id}` };
}

export async function readMedia(id: string): Promise<{ mime: string; bytes: Uint8Array } | null> {
  if (!/^[a-f0-9]{32}$/.test(id)) return null;
  const { db } = await openDatabase();
  if (!db) return null;
  const row = await db.prepare("SELECT mime, bytes FROM media WHERE id = ?").bind(id).first();
  if (!row) return null;
  const mime = typeof row.mime === "string" ? row.mime : "";
  const bytes = toBytes(row.bytes);
  if (!bytes || (mime !== "image/jpeg" && mime !== "image/png" && mime !== "image/webp")) return null;
  return { mime, bytes };
}

function decodeImage(value: string): Uint8Array | null {
  const trimmed = value.trim().replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");
  if (!trimmed || trimmed.length > MAX_BYTES * 2) return null;
  try {
    const bytes = new Uint8Array(Buffer.from(trimmed, "base64"));
    return bytes.byteLength ? bytes : null;
  } catch {
    return null;
  }
}

function sniffImage(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  if (
    bytes.length > 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

function toBytes(value: unknown): Uint8Array | null {
  if (value == null || typeof value === "string" || typeof value === "number") return null;
  try {
    if (value instanceof ArrayBuffer) return new Uint8Array(value);
    const source = value as Uint8Array;
    if (typeof source.byteLength !== "number" || source.byteLength < 1 || typeof source[0] !== "number") return null;
    const copy = new Uint8Array(source.byteLength);
    copy.set(source);
    return copy;
  } catch {
    return null;
  }
}
