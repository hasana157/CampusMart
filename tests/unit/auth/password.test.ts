import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../../../src/lib/auth/password";

describe("password helpers", () => {
  it("hashes passwords with bcrypt and verifies only the matching password", async () => {
    const storedHash = await hashPassword("campusmart123");

    expect(storedHash).not.toBe("campusmart123");
    expect(storedHash).toMatch(/^\$2[aby]\$12\$/);
    await expect(verifyPassword("campusmart123", storedHash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", storedHash)).resolves.toBe(false);
  }, 15_000);
});
