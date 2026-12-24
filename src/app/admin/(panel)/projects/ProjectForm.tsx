"use client";

/**
 * Add / edit project form with a live preview of the quest card
 * (Figma: "ADMIN · Add Project").
 *
 * Fields are normal form inputs; only the values the preview needs are
 * also kept in React state.
 */
import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/admin/FormMessage";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { TagInput } from "@/components/admin/TagInput";
import { Toggle } from "@/components/admin/Toggle";
import { ACCEPT } from "@/lib/storage";
import type { ActionResult, Project, Skill } from "@/lib/types";
import { uploadPicked } from "@/lib/upload-client";
import { slugify } from "@/lib/utils";
import { saveProject } from "./actions";

/** Options for the TYPE dropdown. */
const PROJECT_TYPES = ["Agency", "Internship", "Final project", "Project based", "Personal"];

type ProjectFormProps = {
  project: Project | null; // null = new project
  skills: Skill[];
  /** Success text shown after a save (the page reloads with ?saved=…). */
  notice?: string;
};

export function ProjectForm({ project, skills, notice }: ProjectFormProps) {
  const [state, setState] = useState<ActionResult>(notice ? { ok: true, message: notice } : null);

  // Upload new images from the browser first, then save the form with their URLs.
  // The action only returns when something is wrong; on success it redirects.
  async function submit(form: FormData) {
    const folder = `projects/${slugify(String(form.get("slug") || form.get("title") || "project"))}`;
    try {
      await uploadPicked(form, [{ field: "images", folder, allowed: ACCEPT.image }]);
    } catch (error) {
      setState({ ok: false, message: (error as Error).message });
      return;
    }
    setState(await saveProject(project?.id ?? null, null, form));
  }

  // Values the live preview shows.
  const [title, setTitle] = useState(project?.title ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [type, setType] = useState(project?.type ?? PROJECT_TYPES[0]);
  const [description, setDescription] = useState(project?.description ?? "");
  const [tools, setTools] = useState(project?.tools ?? []);
  const [keptImages, setKeptImages] = useState(project?.images ?? []);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

  const cover = keptImages[0] ?? newImagePreviews[0];

  return (
    <form action={submit} className="grid gap-6 xl:grid-cols-[2fr_1fr]">
      {/* ── Left: the quest details ───────────────────────────── */}
      <div className="panel space-y-6">
        <div>
          <label htmlFor="title" className="label">Title</label>
          <input id="title" name="title" required value={title} className="input"
            onChange={(e) => {
              setTitle(e.target.value);
              // Fill the slug from the title until the user edits the slug by hand.
              if (!slugTouched) setSlug(slugify(e.target.value));
            }} />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <label htmlFor="slug" className="label">URL slug</label>
            <div className="input flex gap-1 focus-within:border-yellow">
              <span className="text-subtle">/quests/</span>
              <input id="slug" name="slug" value={slug} className="min-w-0 flex-1 bg-transparent focus:outline-none"
                onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }} />
            </div>
          </div>
          <div>
            <label htmlFor="type" className="label">Type</label>
            <select id="type" name="type" value={type} onChange={(e) => setType(e.target.value)} className="input">
              {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="platform" className="label">Platform (home filter)</label>
            <select id="platform" name="platform" defaultValue={project?.platform ?? "website"} className="input">
              <option value="website">Website</option>
              <option value="mobile">Mobile</option>
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="label">Show on skill pages</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {skills.map((skill) => (
              <label key={skill.slug}
                className="flex cursor-pointer items-center gap-3 border-2 border-line px-3 py-3 font-label text-[9px] uppercase has-checked:border-yellow has-checked:bg-raised">
                <input type="checkbox" name="skill_slugs" value={skill.slug}
                  defaultChecked={project?.skill_slugs.includes(skill.slug)}
                  className="size-4" style={{ accentColor: skill.color }} />
                {skill.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="description" className="label">Short description</label>
          <textarea id="description" name="description" rows={3} value={description}
            onChange={(e) => setDescription(e.target.value)} className="input" />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="client" className="label">Client</label>
            <input id="client" name="client" defaultValue={project?.client} placeholder="e.g. DikaFarm" className="input" />
          </div>
          <div>
            <label htmlFor="screen_label" className="label">Card window label</label>
            <input id="screen_label" name="screen_label" defaultValue={project?.screen_label} placeholder="e.g. Catalog" className="input" />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="role" className="label">Role</label>
            <input id="role" name="role" defaultValue={project?.role} placeholder="UI/UX Designer" className="input" />
          </div>
          <div>
            <label htmlFor="period" className="label">Period</label>
            <input id="period" name="period" defaultValue={project?.period} placeholder="e.g. Jul – Sep 2025" className="input" />
          </div>
        </div>

        <div>
          <span className="label">Tools</span>
          <TagInput name="tools" defaultValue={project?.tools} onChange={setTools} />
        </div>

        <div>
          <label htmlFor="features" className="label">What it does (one per line: Title | description)</label>
          <textarea id="features" name="features" rows={4} defaultValue={project?.features?.join("\n")}
            placeholder={"Plant catalog | Buyers browse the catalog on the website.\nOrder via WhatsApp | Orders go straight to the owner."}
            className="input" />
        </div>

        {/* Images: existing ones can be removed; new ones are uploaded on save. */}
        <div>
          <span className="label">Cover & screens</span>
          <label className="flex cursor-pointer flex-col items-center gap-1 border-2 border-dashed border-line p-8 text-center hover:border-yellow">
            <span>⇪ Drop images here or browse</span>
            <span className="text-sm text-subtle">PNG, JPG or WebP · up to 10 MB · first image is the cover</span>
            <input type="file" name="images" multiple accept="image/png,image/jpeg,image/webp" className="sr-only"
              onChange={(e) => setNewImagePreviews([...(e.target.files ?? [])].map((f) => URL.createObjectURL(f)))} />
          </label>

          <ul className="mt-4 flex flex-wrap gap-3">
            {keptImages.map((url, index) => (
              <li key={url} className="relative">
                {/* Hidden field tells the server to keep this image. */}
                <input type="hidden" name="keep_images" value={url} />
                <div className="h-20 w-28 border-2 border-line bg-cover bg-center" style={{ backgroundImage: `url(${url})` }} />
                {index === 0 && <span className="absolute top-1 left-1 bg-yellow px-1 font-label text-[8px] text-inset">COVER</span>}
                <button type="button" aria-label="Remove image"
                  onClick={() => setKeptImages(keptImages.filter((u) => u !== url))}
                  className="absolute -top-2 -right-2 size-6 border-2 border-inset bg-red text-xs">✕</button>
              </li>
            ))}
            {newImagePreviews.map((url) => (
              <li key={url} className="h-20 w-28 border-2 border-dashed border-yellow bg-cover bg-center opacity-80"
                style={{ backgroundImage: `url(${url})` }} title="Uploads when you save" />
            ))}
          </ul>
        </div>
      </div>

      {/* ── Right: publish settings and live preview ──────────── */}
      <div className="space-y-6">
        <section className="panel">
          <h2 className="panel-title">Publish</h2>
          <Toggle name="published" label="Published" defaultChecked={project ? project.status === "published" : true} />
          <Toggle name="featured" label="Featured on home" defaultChecked={project?.featured} />
          <Toggle name="show_play" label={'Show "Play" button'} defaultChecked={project?.show_play ?? true} />

          <div className="mt-6 flex gap-3">
            <SubmitButton intent="save">Save ▶</SubmitButton>
            <SubmitButton intent="draft" variant="ghost">Draft</SubmitButton>
          </div>
          <div className="mt-3"><FormMessage state={state} /></div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Live preview</h2>
          <article className="border-2 border-inset bg-page shadow-px4">
            <div className="flex items-center gap-1 border-b-2 border-inset bg-section px-2 py-1">
              <span className="size-2 bg-yellow" /><span className="size-2 bg-green" /><span className="size-2 bg-red" />
            </div>
            <div className="h-36 bg-inset bg-cover bg-top" style={cover ? { backgroundImage: `url(${cover})` } : undefined} />
            <div className="space-y-2 p-4">
              <span className="inline-block border-2 border-yellow px-2 py-1 font-label text-[8px] uppercase text-yellow">{type}</span>
              <p className="font-display text-3xl leading-none uppercase">{title || "Untitled"}</p>
              <p className="text-sm text-muted">{description || "Short description shows here."}</p>
              <div className="flex justify-between border-t-2 border-line pt-3 text-sm">
                <span className="text-subtle">{tools.join(" · ") || "Tools"}</span>
                <span className="font-label text-[9px] text-yellow">PLAY ▶</span>
              </div>
            </div>
          </article>
          <p className="mt-3 text-sm text-muted">This is how the card looks on the skill pages.</p>
        </section>

        <Link href="/admin/projects" className="link">◀ Back to projects</Link>
      </div>
    </form>
  );
}
