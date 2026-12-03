/**
 * The story canvas. Mobile: full-bleed, 100dvh. ≥640px: a centered 9:16 frame on --page.
 * Layers: shapes (behind) → content column (header / body / footer).
 */
export function StoryFrame({
  shapes,
  children,
  className = "",
}: {
  shapes?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="min-h-dvh bg-page sm:flex sm:items-center sm:justify-center sm:p-6">
      <main
        className={`relative isolate mx-auto flex h-dvh w-full flex-col overflow-hidden bg-bg sm:aspect-[9/16] sm:h-[min(calc(100dvh-48px),920px)] sm:w-auto sm:rounded-frame ${className}`}
      >
        {shapes}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col">{children}</div>
      </main>
    </div>
  );
}
