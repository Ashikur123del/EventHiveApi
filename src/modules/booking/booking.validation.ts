import { z } from "zod";
import { MAX_INT } from "../../utils/schemas";

export const createBookingSchema = z.object({
  event_id: z
    .number({ message: "event_id must be a number" })
    .int("event_id must be an integer")
    .min(1, "event_id must be a positive integer")
    .max(MAX_INT),
  tickets_booked: z
    .number({ message: "tickets_booked must be a number" })
    .int("tickets_booked must be an integer")
    .min(1, "Must be at least 1")
    .max(MAX_INT),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
