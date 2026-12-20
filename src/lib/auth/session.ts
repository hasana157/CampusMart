import { redirect } from "next/navigation";

export type SessionUser = {
  id: string;
  name: string;
  role: "BUYER" | "VENDOR" | "ADMIN";
};

export async function getSession(): Promise<SessionUser | null> {
  // TODO: Resolve the authenticated session.
  return null;
}

export async function requireRole(role: SessionUser["role"]): Promise<SessionUser> {
  // TODO: Validate the current session and required role.
  void role;
  redirect("/login");
}
