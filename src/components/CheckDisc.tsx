import { Icon } from "@/components/Icon";

/** Selection indicator: empty ring → filled red disc with a check (shape + color, never color alone). */
export function CheckDisc({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-200 ${
        on ? "bg-red text-fg" : "ring-2 ring-line ring-inset"
      }`}
    >
      {on ? <Icon name="check" size={16} /> : null}
    </span>
  );
}
