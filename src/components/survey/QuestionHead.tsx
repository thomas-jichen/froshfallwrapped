export function QuestionHead({
  headline,
  sub,
  align = "left",
  children,
}: {
  headline: string;
  sub?: string;
  align?: "left" | "center";
  children?: React.ReactNode;
}) {
  return (
    <div className={`px-6 pt-4 ${align === "center" ? "text-center" : ""}`}>
      <h1 className="text-h1 text-balance">{headline}</h1>
      {sub ? <p className="mt-2 text-body text-fg-2 text-pretty">{sub}</p> : null}
      {children}
    </div>
  );
}
