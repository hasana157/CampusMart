/**
 * Open-redirect protection for the ?next= parameter used by login redirects.
 * Only same-site, absolute-path values are accepted. Everything else falls back.
 */

const BLOCKED_TARGETS = ["/login", "/register"];

export function safeNextPath(next: unknown, fallback = "/account"): string {
  if (typeof next !== "string" || next.length === 0 || next.length > 2048) return fallback;

  // Must be a path on this site: "/something", never "//host" or "/\host".
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;

  // Reject control characters (header injection, newline tricks).
  if (/[\u0000-\u001F\u007F]/.test(next)) return fallback;

  // Final proof: resolving against a fake origin must keep us on that origin.
  try {
    const base = "http://campusmart.invalid";
    const url = new URL(next, base);
    if (url.origin !== base) return fallback;
    const path = url.pathname;
    if (BLOCKED_TARGETS.some((p) => path === p || path.startsWith(`${p}/`))) return fallback;
    return `${path}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
