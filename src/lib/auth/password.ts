import { compare, hash } from "bcryptjs";

export const DUMMY_PASSWORD_HASH =
  "$2b$12$.uhoIUlG53AvQH8445Tt1u2TcICY0XGT4byN9x5csKqTH.QqM/UPC";

export function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return compare(password, passwordHash);
}
