import { createHmac, timingSafeEqual } from "node:crypto";
import { Role } from "@prisma/client";

export const SESSION_COOKIE_NAME = "cm_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

const DEVELOPMENT_SECRET = "campusmart-development-only-secret-change-before-deploy";
const signaturePattern = /^[a-f0-9]{64}$/i;

export type SessionTokenPayload = {
  sub: string;
  role: Role;
  exp: number;
};

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET must be configured with at least 32 characters in production.");
    }
    return DEVELOPMENT_SECRET;
  }
  return secret;
}

function sign(input: string): string {
  return createHmac("sha256", getSecret()).update(input).digest("hex");
}

export function signSessionToken(
  userId: string,
  role: Role,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  const payload: SessionTokenPayload = {
    sub: userId,
    role,
    exp: nowSeconds + SESSION_MAX_AGE_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encodedPayload}.${sign(encodedPayload)}`;
}

function isRole(value: unknown): value is Role {
  return value === Role.BUYER || value === Role.VENDOR || value === Role.ADMIN;
}

export function verifySessionToken(
  token: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): SessionTokenPayload | null {
  getSecret();
  if (!token || token.length > 4096) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSignature] = parts;
  if (!signaturePattern.test(providedSignature)) return null;

  const expectedSignature = Buffer.from(sign(encodedPayload), "hex");
  const actualSignature = Buffer.from(providedSignature, "hex");
  if (
    expectedSignature.length !== actualSignature.length ||
    !timingSafeEqual(expectedSignature, actualSignature)
  ) {
    return null;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("sub" in payload) ||
    !("role" in payload) ||
    !("exp" in payload) ||
    typeof payload.sub !== "string" ||
    payload.sub.length === 0 ||
    !isRole(payload.role) ||
    typeof payload.exp !== "number" ||
    !Number.isSafeInteger(payload.exp) ||
    payload.exp <= nowSeconds
  ) {
    return null;
  }

  return { sub: payload.sub, role: payload.role, exp: payload.exp };
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
