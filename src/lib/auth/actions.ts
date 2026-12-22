"use server";

import { Prisma, Role } from "@prisma/client";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "../db";
import { loginSchema, registerSchema } from "../validation/auth";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "./password";
import { isRateLimited, recordFailedAttempt, resetRateLimit } from "./rate-limit";
import { roleHome } from "./role-home";
import { safeRedirect } from "./safe-redirect";
import {
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  signSessionToken,
} from "./session-token";

export type AuthField =
  | "name"
  | "email"
  | "password"
  | "confirmPassword"
  | "role";

export type AuthActionState = {
  fieldErrors?: Partial<Record<AuthField, string>>;
  formError?: string;
};

const genericLoginError = "Invalid email or password.";
const rateLimitError = "Too many failed sign-in attempts. Try again later.";

function formValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function toFieldErrors(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): Partial<Record<AuthField, string>> {
  const errors: Partial<Record<AuthField, string>> = {};
  const allowedFields: AuthField[] = [
    "name",
    "email",
    "password",
    "confirmPassword",
    "role",
  ];

  for (const issue of issues) {
    const field = allowedFields.find((allowedField) => allowedField === issue.path[0]);
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

function rateLimitKey(email: string, clientIp: string): string {
  return `${email.toLocaleLowerCase()}\u0000${clientIp}`;
}

async function clientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
}

async function establishSession(user: { id: string; role: Role }): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    signSessionToken(user.id, user.role),
    sessionCookieOptions(),
  );
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formValue(formData, "name"),
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    confirmPassword: formValue(formData, "confirmPassword"),
    role: formValue(formData, "role") || "BUYER",
  });
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error.issues) };
  }

  const email = parsed.data.email.toLocaleLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existingUser) {
    return { fieldErrors: { email: "An account with this email already exists." } };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  let user: { id: string; role: Role };
  try {
    user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        role: parsed.data.role === "VENDOR" ? Role.VENDOR : Role.BUYER,
      },
      select: { id: true, role: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { fieldErrors: { email: "An account with this email already exists." } };
    }
    throw error;
  }

  await establishSession(user);
  const destination = safeRedirect(
    formValue(formData, "next"),
    roleHome(user.role),
  );
  redirect(destination);
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
  });
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error.issues) };
  }

  const email = parsed.data.email.toLocaleLowerCase();
  const key = rateLimitKey(email, await clientIp());
  if (isRateLimited(key)) return { formError: rateLimitError };

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, passwordHash: true, role: true },
  });
  const passwordMatches = await verifyPassword(
    parsed.data.password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );

  if (!user || !passwordMatches) {
    if (recordFailedAttempt(key)) return { formError: rateLimitError };
    return { formError: genericLoginError };
  }

  resetRateLimit(key);
  await establishSession(user);
  const destination = safeRedirect(
    formValue(formData, "next"),
    roleHome(user.role),
  );
  redirect(destination);
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/");
}
