/** Mirrors private.new_referral_code(): 8 chars from 0-9a-z minus i, l, o, u. */
export const REF_RE = /^[0-9a-hjkmnp-tv-z]{8}$/;
export const REF_COOKIE = "ffw_ref";

export function cleanRef(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const v = input.trim().toLowerCase();
  return REF_RE.test(v) ? v : null;
}
