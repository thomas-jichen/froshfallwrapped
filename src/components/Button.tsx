import Link from "next/link";

type Common = {
  variant?: "primary" | "secondary" | "icon";
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
};

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap transition-opacity duration-200 disabled:pointer-events-none";

const variants = {
  // White pill, black text — the Wrapped primary action.
  primary: "h-13 rounded-full bg-fg px-8 text-title text-bg active:opacity-80 disabled:opacity-40",
  // Text only.
  secondary: "h-11 rounded-full px-4 text-title text-fg active:opacity-60 disabled:opacity-40",
  // 44px translucent circle.
  icon: "size-11 rounded-full bg-surface text-fg active:opacity-60 disabled:opacity-40",
};

function Dots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 rounded-full bg-current"
          style={{ animation: `dot-pulse 1s ease-in-out ${i * 160}ms infinite` }}
        />
      ))}
    </span>
  );
}

export function Button({
  variant = "primary",
  loading = false,
  className = "",
  children,
  disabled,
  ...rest
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <>
          <Dots />
          <span className="sr-only">Loading</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  className = "",
  children,
  href,
  ...rest
}: Omit<Common, "loading"> & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} {...rest} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}
