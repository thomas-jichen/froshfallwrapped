import Link from "next/link";
import { Icon } from "@/components/Icon";

/** The story chrome row: 44px back target · centered micro eyebrow · 44px slot. */
export function TopBar({
  backHref,
  backLabel = "Back",
  eyebrow,
  right,
}: {
  backHref?: string;
  backLabel?: string;
  eyebrow?: string;
  right?: React.ReactNode;
}) {
  return (
    <header className="px-4 pt-3">
      <div className="grid h-11 grid-cols-[44px_1fr_44px] items-center">
        {backHref ? (
          <Link
            href={backHref}
            aria-label={backLabel}
            className="grid size-11 place-items-center rounded-full bg-surface active:opacity-60"
          >
            <Icon name="back" />
          </Link>
        ) : (
          <span />
        )}
        <p className="text-center text-micro uppercase">{eyebrow}</p>
        {right ?? <span />}
      </div>
    </header>
  );
}
