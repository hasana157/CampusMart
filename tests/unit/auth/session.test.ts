import { Role } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  cookieValue: "",
}));

vi.mock("../../../src/lib/db", () => ({
  prisma: { user: { findUnique: mocks.findUnique } },
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (mocks.cookieValue ? { value: mocks.cookieValue } : undefined),
  }),
  headers: async () => new Headers([["x-cm-path", "/account/orders?status=open"]]),
}));

vi.mock("next/navigation", () => ({
  redirect: (destination: string) => {
    throw new Error(`redirect:${destination}`);
  },
}));

import { getSession } from "../../../src/lib/auth/session";
import { signSessionToken } from "../../../src/lib/auth/session-token";

describe("database-backed session", () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = "a".repeat(32);
    mocks.cookieValue = "";
    mocks.findUnique.mockReset();
  });

  it("loads the current role and name from the database", async () => {
    mocks.cookieValue = signSessionToken("user-1", Role.BUYER);
    mocks.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Student",
      role: Role.BUYER,
    });

    await expect(getSession()).resolves.toEqual({
      id: "user-1",
      name: "Student",
      role: Role.BUYER,
    });
    expect(mocks.findUnique).toHaveBeenCalledWith({
      where: { id: "user-1" },
      select: { id: true, name: true, role: true },
    });
  });

  it("returns null when the signed-in user no longer exists", async () => {
    mocks.cookieValue = signSessionToken("deleted-user", Role.BUYER);
    mocks.findUnique.mockResolvedValue(null);

    await expect(getSession()).resolves.toBeNull();
  });
});
