import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { goal, sections } from "@config/survey";
import { getUser, isAdminEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/TopBar";
import { DistributionChart } from "@/components/admin/DistributionChart";
import { buildCharts, sectionLabel, type Distributions } from "@/lib/distributions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Counts = {
  participants: number;
  started: number;
  submitted: number;
  match_opt_in: number;
  submitted_opted_in: number;
  joined_via_referral: number;
  shares_total: number;
  completers_shared: number;
  referral_depth: Record<string, number>;
  submitted_by_day: Record<string, number>;
  as_of: string;
};

const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "—");
const ratio = (n: number, d: number) => (d ? (n / d).toFixed(2) : "—");

/** Aggregates only. The env allowlist gates the page; admin_counts() re-checks in the database. */
export default async function AdminPage() {
  const user = await getUser();
  if (!user || !isAdminEmail(user.email)) notFound();

  const supabase = await createClient();
  const [counts, dist] = await Promise.all([supabase.rpc("admin_counts"), supabase.rpc("admin_distributions")]);
  if (counts.error || !counts.data) notFound();
  const c = counts.data as Counts;
  // Null until supabase/migrations/20261203000000_admin_distributions.sql has been run.
  const charts = dist.error || !dist.data ? null : buildCharts(dist.data as Distributions);

  const depths = Object.entries(c.referral_depth).sort(([a], [b]) => Number(a) - Number(b));
  const maxDepth = depths.length ? Number(depths[depths.length - 1][0]) : 0;

  const metrics: [string, string, string?][] = [
    ["Completed", `${c.submitted} / ${goal.target}`, "toward the 500 goal"],
    ["Completion rate", pct(c.submitted, c.participants), `${c.submitted} of ${c.participants} who signed in`],
    ["Started, not finished", String(c.started - c.submitted)],
    ["Shares per completer", ratio(c.shares_total, c.submitted), `${c.shares_total} share taps`],
    ["Completers who shared", pct(c.completers_shared, c.submitted)],
    ["Joined via a link", pct(c.joined_via_referral, c.participants), String(c.joined_via_referral)],
    ["Longest referral chain", `${maxDepth} hop${maxDepth === 1 ? "" : "s"}`],
    ["Match opt-in rate", pct(c.submitted_opted_in, c.submitted), `${c.match_opt_in} opted in overall`],
  ];

  return (
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto max-w-[560px]">
        <TopBar backHref="/" eyebrow="Admin" />
        <main className="px-6 pt-8 pb-16">
          <h1 className="text-h1">Counts</h1>
          <p className="mt-2 text-caption text-fg-2">
            Aggregates only · as of {new Date(c.as_of).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} PT
          </p>

          <dl className="mt-8 divide-y divide-line">
            {metrics.map(([label, value, note]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-body text-fg-2">
                  {label}
                  {note ? <span className="block text-caption">{note}</span> : null}
                </dt>
                <dd className="text-title tabular">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-12 text-h2">Answers</h2>
          <p className="mt-2 text-caption text-fg-2">
            Completers only. Hover a bar for the exact count.
          </p>
          {charts ? (
            sections.map((s) => (
              <section key={s.id} aria-label={sectionLabel(s.id)} className="mt-8">
                <p className="text-micro uppercase text-fg-2">{s.label}</p>
                <div className="divide-y divide-line">
                  {charts
                    .filter((ch) => ch.section === s.id)
                    .map((ch) => (
                      <div key={ch.id} className="py-6">
                        <DistributionChart chart={ch} interactive />
                      </div>
                    ))}
                </div>
              </section>
            ))
          ) : (
            <p className="mt-4 text-body text-fg-2">
              Charts need one more database function. Run{" "}
              <code className="text-fg">supabase/migrations/20261203000000_admin_distributions.sql</code> in the
              Supabase SQL Editor, then reload.
            </p>
          )}

          <h2 className="mt-12 text-h2">Referral hops</h2>
          <p className="mt-2 text-caption text-fg-2">0 = came in directly. 1 = brought in by someone at 0, and so on.</p>
          <dl className="mt-4 divide-y divide-line">
            {depths.map(([d, n]) => (
              <div key={d} className="flex justify-between py-3">
                <dt className="text-body text-fg-2">{d}</dt>
                <dd className="text-title tabular">{n}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-12 text-h2">Completed per day</h2>
          <dl className="mt-4 divide-y divide-line">
            {Object.entries(c.submitted_by_day).map(([d, n]) => (
              <div key={d} className="flex justify-between py-3">
                <dt className="text-body text-fg-2 tabular">{d}</dt>
                <dd className="text-title tabular">{n}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-12 text-caption text-fg-2">
            <a href="/admin/export" className="text-fg underline underline-offset-4">
              Aggregates as JSON
            </a>{" "}
            · counts and answer tallies, no rows
          </p>
        </main>
      </div>
    </div>
  );
}
