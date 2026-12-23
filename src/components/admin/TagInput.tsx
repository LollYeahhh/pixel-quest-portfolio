"use client";

/**
 * List of short tags: type a word, press Enter to add, ✕ to remove.
 * Used for project TOOLS and the profile INVENTORY.
 *
 * Each tag is sent as its own hidden form field with the same name,
 * so the Server Action reads them with form.getAll(name).
 */
import { useState } from "react";

type TagInputProps = {
  name: string;
  defaultValue?: string[];
  /** Called on every change, e.g. to refresh a live preview. */
  onChange?: (tags: string[]) => void;
};

export function TagInput({ name, defaultValue = [], onChange }: TagInputProps) {
  const [tags, setTags] = useState(defaultValue);
  const [draft, setDraft] = useState("");

  function update(next: string[]) {
    setTags(next);
    onChange?.(next);
  }

  function add() {
    const tag = draft.trim();
    // Skip empty input and duplicates (ignoring upper/lower case).
    if (tag && !tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      update([...tags, tag]);
    }
    setDraft("");
  }

  return (
    <div className="input flex flex-wrap items-center gap-2 focus-within:border-yellow">
      {tags.map((tag) => (
        <span key={tag} className="flex items-center gap-2 bg-yellow px-2 py-1 font-label text-[9px] uppercase text-inset">
          {tag}
          <button type="button" aria-label={`Remove ${tag}`} onClick={() => update(tags.filter((t) => t !== tag))}>
            ✕
          </button>
          <input type="hidden" name={name} value={tag} />
        </span>
      ))}

      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          // Enter adds a tag instead of submitting the whole form.
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
        placeholder="Type and press Enter…"
        aria-label="Add a tag"
        className="min-w-40 flex-1 bg-transparent placeholder:text-subtle focus:outline-none"
      />
    </div>
  );
}
