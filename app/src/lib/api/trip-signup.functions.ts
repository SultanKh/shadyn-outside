import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { assertTripChoice, requireDatabase } from "../content.server";

const tripSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  city: z.string().trim().min(2, "City is too short").max(80),
  age: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "Age should be a number.")
    .refine((value) => {
      const age = Number(value);
      return age >= 1 && age <= 120;
    }, "Age should be a number."),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "That email does not look right."),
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
        `INSERT INTO trip_requests (name, email, phone, trip, level, note, created_at, city, age)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          data.name,
          data.email,
          data.phone,
          data.trip,
          "",
          data.note ?? "",
          new Date().toISOString(),
          data.city,
          data.age,
        )
        .run();

      return { ok: true as const, error: null };
    } catch {
      return { ok: false as const, error: "That did not send. Try it once more." };
    }
  });
