import { z } from "zod";
import { safeNextPath } from "./redirect";

// bcrypt only uses the first 72 bytes of a password, so cap the length there.
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/\d/, "Password must contain a number");

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email is too long")
  .pipe(z.email("Enter a valid email address"));

/** Public registration. ADMIN can never be self-registered. */
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80, "Name is too long"),
  email,
  password,
  role: z.enum(["BUYER", "VENDOR"]).default("BUYER"),
});

export const loginSchema = z.object({
  email,
  // Do not enforce complexity on login, only that something was typed.
  password: z.string().min(1, "Enter your password").max(72),
  next: z
    .string()
    .optional()
    .transform((value) => safeNextPath(value)),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
