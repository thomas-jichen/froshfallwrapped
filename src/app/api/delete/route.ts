import { cookies } from "next/headers";
import { site } from "@config/survey";
import { getUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(req.url).origin]);
  try {
    allowed.add(new URL(site.url).origin);
  } catch {}
  const fetchSite = req.headers.get("sec-fetch-site");
  return allowed.has(origin) && (!fetchSite || fetchSite === "same-origin");
}

/**
 * Delete-my-data. Removes the auth user (email); the database cascades to every row and
 * ON DELETE SET NULL clears any referred_by_code that pointed at this person.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    return new Response("Unsupported Media Type", { status: 415 });
  }
  const body = (await req.json().catch(() => null)) as { confirm?: string } | null;
  if (body?.confirm !== "delete") return new Response("Bad Request", { status: 400 });

  const user = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return new Response("Couldn't delete. Try again.", { status: 500 });

  const store = await cookies();
  for (const c of store.getAll()) {
    if (c.name.startsWith("sb-") || c.name === "ffw_ref") store.delete(c.name);
  }
  return Response.json({ ok: true });
}

export function GET() {
  return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });
}
