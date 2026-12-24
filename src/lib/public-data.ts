/**
 * Read-only queries for the public site.
 *
 * Visitors are not signed in, so these run as the "anon" role and the RLS
 * rules in supabase/schema.sql only return published / visible rows.
 * `cache()` makes each query run once per page request, even when the layout
 * and the page both ask for the same data.
 */
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { JourneyLevel, Photo, Profile, Project, Skill, WorkLog } from "@/lib/types";

/** All skills, in the order set in Admin › Skills. */
export const getSkills = cache(async (): Promise<Skill[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("skills").select("*").order("sort_order");
  return data ?? [];
});

/** Published projects, in the order set in Admin › Projects (newest first). */
export const getProjects = cache(async (): Promise<Project[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("*").eq("status", "published").order("sort_order");
  return data ?? [];
});

/** The single profile row (name, bio, photo, CV …). */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from("profile").select("*").eq("id", 1).maybeSingle();
  return data;
});

/** Journey levels, first to last. */
export const getJourney = cache(async (): Promise<JourneyLevel[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("journey_levels").select("*").order("sort_order");
  return data ?? [];
});

/** "Where I've worked" rows, newest first. Empty until migration 002 is run. */
export const getWorkLog = cache(async (): Promise<WorkLog[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("work_log").select("*").order("sort_order");
  return data ?? [];
});

/** Visible photos, newest first. */
export const getPhotos = cache(async (): Promise<Photo[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("photos").select("*").eq("visible", true).order("created_at", { ascending: false });
  return data ?? [];
});

/** Keys of the homepage sections that are switched on, in display order. */
export const getHomepageSections = cache(async (): Promise<string[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from("homepage_sections").select("key").eq("enabled", true).order("sort_order");
  return (data ?? []).map((row) => row.key as string);
});

/** Projects that belong to one skill. */
export function projectsOfSkill(projects: Project[], slug: string): Project[] {
  return projects.filter((p) => p.skill_slugs.includes(slug));
}

/** The PHOTOGRAPHY skill shows the photo gallery instead of project cards. */
export const PHOTO_SKILL = "photo";

/** Short status under a skill name: "3 quests", "Gallery", "Coming soon". */
export function skillNote(slug: string, projectCount: number): string {
  if (slug === PHOTO_SKILL) return "Gallery";
  if (projectCount === 0) return "Coming soon";
  return `${projectCount} quest${projectCount === 1 ? "" : "s"}`;
}

/**
 * Screens shipped in public/projects (exported from the Figma design), used
 * until real screens are uploaded in Admin › Projects.
 */
const DESIGN_SCREENS: Record<string, string> = {
  dikafarm: "/projects/dikafarm.png",
  noto: "/projects/noto.png",
  "desa-dukuhtengah": "/projects/desa-dukuhtengah.png",
  "kai-checksheet": "/projects/kai-checksheet.png",
  sayabantu: "/projects/sayabantu.png",
  "seven-inc": "/projects/seven-inc.png",
  "is-program-web": "/projects/is-program-web.jpg",
};

/** All screens of a project: uploaded ones, else the design export. */
export function projectImages(project: Project): string[] {
  if (project.images.length) return project.images;
  const fallback = DESIGN_SCREENS[project.slug];
  return fallback ? [fallback] : [];
}

/** Mobile apps are shown whole (phone screen), websites are cropped from the top. */
export function isPhoneShot(project: Project) {
  return project.platform === "mobile";
}

/** Portrait: the uploaded photo, else the one from the design. */
export function playerPhoto(profile: Profile | null): string {
  return profile?.photo_url || "/player.png";
}

/** "Title | description" → { title, body }. */
export function parseFeature(line: string) {
  const [title, ...rest] = line.split("|");
  return { title: title.trim(), body: rest.join("|").trim() };
}
