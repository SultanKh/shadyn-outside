// /admin checks the password against the ADMIN_PASSWORD environment variable.
// Set it in the Vercel project, or in app/.env for local vite.
// Never hardcode a password and never log the value.
import { timingSafeEqual } from "node:crypto";

import { getCookie, setCookie } from "@tanstack/react-start/server";

import { bindings } from "./bindings.server";

export const ADMIN_PASSWORD_ENV = "ADMIN_PASSWORD";
export const ADMIN_COOKIE = "shadyn_admin";
const SESSION_MESSAGE = "outside-with-shadyn-admin-v1";
const WEEK = 60 * 60 * 24 * 7;

export function readAdminPassword(): string {
  const fromProcess = process.env[ADMIN_PASSWORD_ENV]?.trim() ?? "";
  if (fromProcess) return fromProcess;
  try {
    return bindings().ADMIN_PASSWORD?.trim() ?? "";
  } catch {
    return "";
  }
}

export async function passwordMatches(input: string, expected: string): Promise<boolean> {
  const [left, right] = await Promise.all([sha256(input), sha256(expected)]);
  return timingSafeEqual(left, right);
}

export async function makeSessionToken(password: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(SESSION_MESSAGE),
  );
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function sessionMatches(password: string, token: string): Promise<boolean> {
  const expected = await makeSessionToken(password);
  const [left, right] = await Promise.all([sha256(expected), sha256(token)]);
  return timingSafeEqual(left, right);
}

export async function isCurrentAdmin(): Promise<boolean> {
  const password = readAdminPassword();
  if (!password) return false;
  const token = getCookie(ADMIN_COOKIE);
  if (!token) return false;
  return sessionMatches(password, token);
}

export async function signInAdmin(password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const expected = readAdminPassword();
  if (!expected) {
    return {
      ok: false,
      error: "Admin sign-in is not set up. Set the ADMIN_PASSWORD environment variable.",
    };
  }
  if (!(await passwordMatches(password, expected))) {
    return { ok: false, error: "That password does not match." };
  }
  const token = await makeSessionToken(expected);
  setCookie(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEEK,
  });
  return { ok: true };
}

export function signOutAdmin() {
  setCookie(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

async function sha256(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return new Uint8Array(digest);
}
