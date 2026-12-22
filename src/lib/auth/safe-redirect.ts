const LOCAL_ORIGIN = "https://campusmart.invalid";
const encodedPathSeparator = /%(?:2f|5c)/i;
const controlCharacter = /[\u0000-\u001f\u007f]/;

function normalizeLocalPath(value: string): string | null {
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    value.includes("\\") ||
    controlCharacter.test(value) ||
    encodedPathSeparator.test(value)
  ) {
    return null;
  }

  try {
    const url = new URL(value, LOCAL_ORIGIN);
    if (url.origin !== LOCAL_ORIGIN) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function safeRedirect(
  destination: string | null | undefined,
  fallback?: string,
): string;
export function safeRedirect(
  destination: string | null | undefined,
  fallback: null,
): string | null;
export function safeRedirect(
  destination: string | null | undefined,
  fallback: string | null = "/",
): string | null {
  const safeDestination =
    typeof destination === "string" ? normalizeLocalPath(destination) : null;
  if (safeDestination !== null) return safeDestination;
  if (fallback === null) return null;
  return normalizeLocalPath(fallback) ?? "/";
}
