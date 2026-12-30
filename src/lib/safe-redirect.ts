/**
 * Only ever send someone to a page on this site. Anything that isn't a plain
 * path ("//other.com", "https://...", "/\other.com") falls back.
 */
export function safeRedirectPath(value: string | null | undefined, fallback = "/community"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
