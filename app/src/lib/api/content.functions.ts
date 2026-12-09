import { createServerFn } from "@tanstack/react-start";

import { isCurrentAdmin, signInAdmin, signOutAdmin } from "../admin-auth.server";
import { footerInputSchema, sectionInputSchema, tripInputSchema } from "../content";
import {
  databaseKind,
  deleteTrip,
  moveTrip,
  readFooter,
  readSections,
  readTrips,
  saveFooter,
  saveSection,
  saveTrip,
} from "../content.server";

const passthrough = (data: unknown) => data;

export const fetchHomepage = createServerFn({ method: "GET" }).handler(async () => {
  const sections = await readSections();
  return { sections };
});

export const fetchTripsPage = createServerFn({ method: "GET" }).handler(async () => {
  const trips = await readTrips();
  return { trips };
});

export const fetchFooter = createServerFn({ method: "GET" }).handler(async () => {
  return readFooter();
});

export const loadAdminPage = createServerFn({ method: "GET" }).handler(async () => {
  const signedIn = await isCurrentAdmin();
  if (!signedIn) return { signedIn: false as const };
  const [sections, trips, footer, storage] = await Promise.all([
    readSections(),
    readTrips(),
    readFooter(),
    databaseKind(),
  ]);
  return { signedIn: true as const, sections, trips, footer, storage };
});

export const saveSiteFooter = createServerFn({ method: "POST" })
  .validator(passthrough)
  .handler(async ({ data }) => {
    if (!(await isCurrentAdmin())) return { ok: false as const, error: "Sign in first." };
    const parsed = footerInputSchema.safeParse(data);
    if (!parsed.success) return { ok: false as const, error: "Check the fields and try again." };
    return saveFooter(parsed.data);
  });

export const loginAdmin = createServerFn({ method: "POST" })
  .validator(passthrough)
  .handler(async ({ data }) => {
    const password = typeof data === "object" && data && "password" in data ? String(data.password ?? "") : "";
    if (password.length > 200) return { ok: false as const, error: "That password does not match." };
    return signInAdmin(password);
  });

export const logoutAdmin = createServerFn({ method: "POST" })
  .validator(passthrough)
  .handler(async () => {
    if (!(await isCurrentAdmin())) return { ok: false as const };
    signOutAdmin();
    return { ok: true as const };
  });

export const saveHomepageSection = createServerFn({ method: "POST" })
  .validator(passthrough)
  .handler(async ({ data }) => {
    if (!(await isCurrentAdmin())) return { ok: false as const, error: "Sign in first." };
    const parsed = sectionInputSchema.safeParse(data);
    if (!parsed.success) return { ok: false as const, error: "Check the fields and try again." };
    return saveSection(parsed.data);
  });

export const saveUpcomingTrip = createServerFn({ method: "POST" })
  .validator(passthrough)
  .handler(async ({ data }) => {
    if (!(await isCurrentAdmin())) return { ok: false as const, error: "Sign in first." };
    const parsed = tripInputSchema.safeParse(data);
    if (!parsed.success) return { ok: false as const, error: "Check the fields and try again." };
    return saveTrip(parsed.data);
  });

export const removeUpcomingTrip = createServerFn({ method: "POST" })
  .validator(passthrough)
  .handler(async ({ data }) => {
    if (!(await isCurrentAdmin())) return { ok: false as const, error: "Sign in first." };
    const id = typeof data === "object" && data && "id" in data ? String(data.id ?? "") : "";
    return deleteTrip(id);
  });

export const reorderUpcomingTrip = createServerFn({ method: "POST" })
  .validator(passthrough)
  .handler(async ({ data }) => {
    if (!(await isCurrentAdmin())) return { ok: false as const, error: "Sign in first." };
    const record = typeof data === "object" && data ? (data as { id?: unknown; direction?: unknown }) : {};
    const id = String(record.id ?? "");
    const direction = record.direction === "up" || record.direction === "down" ? record.direction : null;
    if (!direction) return { ok: false as const, error: "Check the fields and try again." };
    return moveTrip(id, direction);
  });
