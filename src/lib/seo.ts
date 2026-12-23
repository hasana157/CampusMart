export function createPageTitle(title: string): string {
  return `${title} | CampusMart`;
}

export function getSiteUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  return configuredUrl || "https://campusmart.example";
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
