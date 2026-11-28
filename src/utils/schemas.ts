import { z } from "zod";

export const MAX_INT = 2147483647;


export const idParamSchema = z.object({
  id: z
    .string()
    .refine(
      (v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= MAX_INT,
      "Invalid id",
    ),
});
