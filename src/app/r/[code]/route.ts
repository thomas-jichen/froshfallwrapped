import { NextResponse, type NextRequest } from "next/server";
import { cleanRef, REF_COOKIE } from "@/lib/referral";

/**
 * Referral links: /r/<code>. Remember the code for 7 days (httpOnly), then go home.
 * Existence is checked by the database when the participant row is created, not here,
 * so this endpoint can't be used to probe which codes are real.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  const ref = cleanRef(code);
  if (ref && !req.cookies.get(REF_COOKIE)) {
    res.cookies.set(REF_COOKIE, ref, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
