/**
 * Row types for every table in supabase/schema.sql.
 *
 * Written by hand so they are easy to read. If you change a column in the
 * schema, change the matching field here too.
 */

export type ProjectStatus = "published" | "draft" | "hidden";
export type ProjectPlatform = "website" | "mobile";

export type Skill = {
  id: string;
  slug: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  in_dropdown: boolean;
  sort_order: number;
};

export type Project = {
  id: string;
  title: string;
  slug: string;
  type: string;
  platform: ProjectPlatform;
  skill_slugs: string[];
  description: string;
  role: string;
  period: string;
  tools: string[];
  images: string[];
  status: ProjectStatus;
  featured: boolean;
  show_play: boolean;
  sort_order: number;
  updated_at: string;
  /** Added in migration 002 — may be missing until it is run. */
  screen_label?: string;
  client?: string;
  /** "Title | description" per feature. */
  features?: string[];
};

export type Photo = {
  id: string;
  url: string;
  caption: string;
  album: string;
  taken_on: string | null;
  visible: boolean;
  created_at: string;
};

export type HomepageSection = {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  sort_order: number;
};

export type Profile = {
  id: 1;
  name: string;
  headline: string;
  bio: string;
  photo_url: string | null;
  inventory: string[];
  open_to_work: boolean;
  show_cv_button: boolean;
  cv_url: string | null;
  mark_last_level: boolean;
  /** Added in migration 002. */
  guild?: string;
  major?: string;
  skills_main?: string[];
  skills_extra?: string[];
  /** Migration 003: true = public pages show the maintenance screen. */
  maintenance?: boolean;
};

export type JourneyLevel = {
  id: string;
  year_label: string;
  title: string;
  place: string;
  sort_order: number;
  /** Added in migration 002. */
  kind?: string;
  status?: "cleared" | "in_progress";
  link_label?: string;
  link_url?: string;
};

/** A row of the "Where I've worked" table (migration 002). */
export type WorkLog = {
  id: string;
  company: string;
  role: string;
  period: string;
  active: boolean;
  sort_order: number;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  category: string;
  body: string;
  is_read: boolean;
  archived: boolean;
  created_at: string;
};

/**
 * What a form's server action sends back, so the form can show
 * "Saved" or the error text next to the Save button.
 */
export type ActionResult = { ok: boolean; message: string; /** Set on contact-form success, to replay the toast. */ sentAt?: number } | null;
