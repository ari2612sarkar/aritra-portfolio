/** Join class names, dropping falsy values. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Resolve a path in /public against the configured base path. */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL;
  return `${base}${path.replace(/^\//, '')}`;
}

/** Two-digit index used for section and list numbering. */
export const pad2 = (n: number) => String(n).padStart(2, '0');
