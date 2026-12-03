/** Shared by the browser (login form) and the server (auth.ts). The DB hook is the real gate. */
const STANFORD = /^[a-z0-9][a-z0-9._-]{0,63}@stanford\.edu$/;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isStanfordEmail(email: string) {
  return STANFORD.test(normalizeEmail(email));
}
