import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { storeAdminImage } from "../media.server";

const uploadSchema = z.object({
  dataBase64: z.string().min(32).max(3_600_000),
});

export const uploadAdminImage = createServerFn({ method: "POST" })
  .validator(uploadSchema)
  .handler(async ({ data }) => storeAdminImage(data.dataBase64));
