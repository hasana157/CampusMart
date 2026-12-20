import { Role } from "@prisma/client";

export function roleHome(role: Role): string {
  if (role === Role.VENDOR) return "/vendor/dashboard";
  if (role === Role.ADMIN) return "/admin";
  return "/account";
}
