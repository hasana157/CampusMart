import { Role } from "@prisma/client";
import { afterEach, describe, expect, it } from "vitest";
import {
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "../../../src/lib/auth/session-token";

const nowSeconds = 1_800_000_000;

describe("signed session tokens", () => {
  afterEach(() => {
    delete process.env.AUTH_SECRET;
  });

  it("signs and verifies the user id, role, and seven-day expiry", () => {
    process.env.AUTH_SECRET = "a".repeat(32);

    const token = signSessionToken("user-123", Role.VENDOR, nowSeconds);
    expect(verifySessionToken(token, nowSeconds)).toEqual({
      sub: "user-123",
      role: Role.VENDOR,
      exp: nowSeconds + SESSION_MAX_AGE_SECONDS,
    });
  });

  it("rejects tampered and expired tokens", () => {
    process.env.AUTH_SECRET = "a".repeat(32);
    const token = signSessionToken("user-123", Role.BUYER, nowSeconds);
    const [payload, signature] = token.split(".");
    const tampered = `${payload}.${signature[0] === "a" ? "b" : "a"}${signature.slice(1)}`;

    expect(verifySessionToken(tampered, nowSeconds)).toBeNull();
    expect(verifySessionToken(token, nowSeconds + SESSION_MAX_AGE_SECONDS)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    process.env.AUTH_SECRET = "a".repeat(32);
    expect(verifySessionToken(undefined, nowSeconds)).toBeNull();
    expect(verifySessionToken("not-a-token", nowSeconds)).toBeNull();
    expect(verifySessionToken("payload.not-hex", nowSeconds)).toBeNull();
  });
});
