/**
 * Pixel on/off switch (the "Toggle" component in Figma).
 *
 * It is a real checkbox underneath, so it works inside any <form>:
 * when on, the form sends `name=on`; when off, it sends nothing.
 * Read it in a Server Action with checked(form, name) from lib/utils.
 */
type ToggleProps = {
  name: string;
  label: string;
  defaultChecked?: boolean;
  /** Optional smaller grey line under the label. */
  hint?: string;
};

export function Toggle({ name, label, defaultChecked, hint }: ToggleProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
      <span>
        <span className="block text-cream">{label}</span>
        {hint && <span className="block text-sm text-subtle">{hint}</span>}
      </span>

      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />

      {/* Track: grey when off, green when on. The knob slides right when on. */}
      <span
        aria-hidden
        className="relative h-7 w-14 shrink-0 border-2 border-inset bg-line transition-colors
          peer-checked:bg-green peer-focus-visible:outline-2 peer-focus-visible:outline-yellow
          peer-checked:[&>span]:translate-x-7"
      >
        <span className="absolute top-0.5 left-0.5 size-5 border-2 border-inset bg-cream transition-transform" />
      </span>
    </label>
  );
}
