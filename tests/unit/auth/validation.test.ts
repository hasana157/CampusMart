import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../../../src/lib/validation/auth";

describe("authentication schemas", () => {
  it("accepts valid login credentials and rejects invalid email or an empty password", () => {
    expect(loginSchema.safeParse({ email: "student@example.edu", password: "pass" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "not-an-email", password: "pass" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "student@example.edu", password: "" }).success).toBe(false);
  });

  it("validates registration details, password complexity, role, and confirmation", () => {
    const valid = {
      name: "Student Name",
      email: "student@example.edu",
      password: "campusmart123",
      confirmPassword: "campusmart123",
    };

    expect(registerSchema.safeParse(valid).success).toBe(true);
    expect(registerSchema.safeParse({ ...valid, name: "A" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "letters-only", confirmPassword: "letters-only" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, confirmPassword: "different123" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, role: "ADMIN" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "a".repeat(72) + "1", confirmPassword: "a".repeat(72) + "1" }).success).toBe(false);
    expect(registerSchema.parse(valid).role).toBe("BUYER");
  });
});
