import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { assertTripChoice, requireDatabase } from "../content.server";

const tripSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  phone: z.string().trim().min(6, "Phone number is too short").max(40),
  trip: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Pick a trip from the list.")
    .max(40),
  note: z.string().trim().max(600).optional(),
});

export type TripRequestInput = z.infer<typeof tripSchema>;

export const requestTripSpot = createServerFn({ method: "POST" })
  .validator(tripSchema)
  .handler(async ({ data }) => {
    const choice = await assertTripChoice(data.trip);
    if (choice === "offline") {
      return { ok: false as const, error: "The waiting list is offline right now." };
    }
    if (choice === "unknown") {
      return { ok: false as const, error: "Pick a trip from the list." };
    }

    const DB = await requireDatabase();
    if (!DB) {
      return { ok: false as const, error: "The waiting list is offline right now." };
    }

    try {
      await DB.prepare(
        `INSERT INTO trip_requests (name, email, phone, trip, level, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          data.name,
          "",
          data.phone,
          data.trip,
          "",
          data.note ?? "",
          new Date().toISOString(),
        )
        .run();

      return { ok: true as const, error: null };
    } catch {
      return { ok: false as const, error: "That did not send. Try it once more." };
    }
  });
