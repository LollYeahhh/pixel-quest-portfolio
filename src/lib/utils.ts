/**
 * Small helpers shared by the admin pages.
 */

/**
 * Turns a title into a URL-safe slug.
 * @example slugify("Desa Dukuhtengah!") // "desa-dukuhtengah"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // drop accents: "é" → "e"
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Moves one item of a list up (-1) or down (+1) and returns a new list.
 * Used by every "reorder" control (skills, homepage sections, journey levels).
 * Moving past either end returns the list unchanged.
 */
export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

/**
 * Reads a text field from FormData. Missing fields become "".
 */
export function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Reads a checkbox from FormData. A ticked box sends "on"; an unticked box sends nothing.
 */
export function checked(form: FormData, name: string): boolean {
  return form.get(name) === "on";
}

/**
 * Formats an ISO date as a short, human label, e.g. "3 min ago" or "12 Dec".
 */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const seconds = Math.floor((now.getTime() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/**
 * Joins class names, skipping empty or false values.
 * @example cx("btn", isActive && "btn-active") // "btn btn-active" or "btn"
 */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
