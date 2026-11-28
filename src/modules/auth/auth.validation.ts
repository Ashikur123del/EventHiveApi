import { z } from "zod";

export const signupSchema = z.object({
  name: z.string({ message: "Name is required" }).trim().min(1, "Name is required").max(255),
  email: z
    .string({ message: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(255),
  password: z
    .string({ message: "Password is required" })
    .min(6, "Password must be at least 6 characters")
    .max(100),
  role: z
    .enum(["attendee", "organizer"], { message: "Role must be attendee or organizer" })
    .optional()
    .default("attendee"),
});

export const loginSchema = z.object({
  email: z.string({ message: "Email is required" }).trim().toLowerCase().email("Invalid email address"),
  password: z.string({ message: "Password is required" }).min(1, "Password is required"),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
