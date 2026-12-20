import { Role } from "@prisma/client";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "../db";
import { safeRedirect } from "./safe-redirect";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "./session-token";

export type SessionUser = {
  id: string;
  name: string;
  role: Role;
};

async function requestPath(): Promise<string> {
  const requestHeaders = await headers();
  return safeRedirect(requestHeaders.get("x-cm-path"), "/");
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!token) return null;

  const user = await prisma.user.findUnique({
    where: { id: token.sub },
    select: { id: true, name: true, role: true },
  });
  if (!user) return null;

  return user;
}

export async function requireSession(): Promise<SessionUser> {
  const user = await getSession();
  if (user) return user;

  const next = await requestPath();
  redirect(`/login?next=${encodeURIComponent(next)}`);
}

export async function requireRole(role: SessionUser["role"]): Promise<SessionUser> {
  const user = await requireSession();
  if (user.role !== role) redirect("/");
  return user;
}
