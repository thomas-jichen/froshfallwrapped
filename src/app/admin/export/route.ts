import { getUser, isAdminEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { buildCharts, type Distributions } from "@/lib/distributions";

export const dynamic = "force-dynamic";

/**
 * Admin-only JSON of everything on /admin: the counts and each question's tallies.
 * Aggregates only. Answers become labeled tallies from config, so no typed text ever leaves.
 */
export async function GET() {
  const user = await getUser();
  if (!user || !isAdminEmail(user.email)) return new Response("Not found", { status: 404 });

  const supabase = await createClient();
  const [counts, dist] = await Promise.all([supabase.rpc("admin_counts"), supabase.rpc("admin_distributions")]);
  if (counts.error || !counts.data) return new Response("Not found", { status: 404 });

  const d = dist.error || !dist.data ? null : (dist.data as Distributions);
  const body = {
    counts: counts.data,
    submitted: d?.submitted ?? null,
    charts: d ? buildCharts(d) : null,
    /** Why the charts are missing, e.g. PGRST202 until the distributions migration has run. */
    chartsError: dist.error ? { code: dist.error.code, message: dist.error.message } : null,
  };
  return new Response(JSON.stringify(body, null, 1), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}
