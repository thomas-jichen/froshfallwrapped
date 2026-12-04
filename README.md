# Frosh Fall Wrapped

A short, opt-in survey of how Stanford's Class of 2030 spent fall quarter, and a card of your own quarter at the end. The full Wrapped (class comparisons, opt-in matches) ships over break.

- **Stack:** Next.js 16 (App Router) · Supabase (Postgres + Auth) · Vercel
- **Spec and context:** `Claude Code handoff.md`
- **Design system:** `DESIGN.md`
- **Option list sources:** `RESEARCH.md`

## Run it locally

```bash
npm install
npm run dev            # http://localhost:3000
```

Without Supabase keys you can still click through everything. On `/login`, tap **Skip sign-in (dev only)**, which takes you through survey → card with nothing saved. The design-preview routes are `/dev/survey` and `/dev/card`. They exist only under `next dev`, and production builds return 404.

## Where things live

| What | Where |
|---|---|
| Every question, bucket, date and line of copy | `config/survey.ts` |
| Option lists (dorms, dining, frats, departments…) | `config/options.json` |
| Database: tables, RLS, triggers, RPCs, auth hook | `supabase/migrations/20261202000000_init.sql` |
| Database security test | `supabase/tests/security.sql` |
| Card layout (shared by the page and the PNG) | `src/components/card/CardLayout.tsx` |
| Security headers and CSP | `next.config.ts`, `src/proxy.ts` |

Editing a label in `options.json` needs no code change. Once the survey is live, keep option **ids** stable, because answers store ids. If you change questions, bump `configVersion` in `config/survey.ts`.

## Launch setup

### 1. Domain
- Add the DNS records Vercel shows in step 4. No email setup is needed; the site lists no contact address.

### 2. Supabase
1. **Create the project** in the West US (North California) region on the free plan.
2. **Run the migration:** SQL Editor → paste `supabase/migrations/20261202000000_init.sql` → Run.
   Then paste and run `supabase/migrations/20261203000000_admin_distributions.sql`, which powers the answer charts on /admin.
3. **Add yourself as admin:** `insert into private.admins (email) values ('<you>@stanford.edu');`. Never commit your email.
4. **Hook:** Authentication → Hooks → **Before User Created** → Postgres → `public.hook_before_user_created`.
5. **Providers:** Authentication → Sign In / Providers. Turn on **Google** with the client ID and secret from step 3, and turn off Email, Phone and Anonymous.
6. **URL configuration:** the Site URL is `https://<domain>`. Add these redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://<domain>/auth/callback`
   - `https://*-<vercel-team>.vercel.app/**`
7. **Rate limits:** Authentication → Rate Limits. Raise "sign ups and sign ins" to about 300 per 5 minutes, in case dorm wifi shares IPs.
8. **Cron:** Integrations → Cron → enable, then run the commented `cron.schedule` block at the bottom of the migration. That schedules the Mar 20, 2027 deletion of raw answers.
9. **Security test:** paste `supabase/tests/security.sql` into the SQL Editor and run it. The last result must be `ALL CHECKS PASSED`. It rolls back, so nothing is saved.

### 3. Google Cloud (Sign in with Google)
1. Create a project.
2. **Google Auth Platform → Branding.**
   - Set the app name. The support email must be your own Google account or a Google Group you manage; it's only shown on Google's consent screen, not on the site.
   - Optional: `https://<domain>` as the home page link.
   - Authorized domains: `<domain>` and `<project-ref>.supabase.co`.
   - No logo, since uploading one triggers verification.
3. **Audience:** choose External, then **Publish app**. Basic scopes need no review.
4. **Clients → Create → Web application.**
   - JavaScript origins: `https://<domain>` and `http://localhost:3000`.
   - Redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
5. Paste the client ID and secret into Supabase (step 2.5).

The account picker is limited to `@stanford.edu` (the `hd` hint). The real check is the database hook, which rejects any other account.

### 4. Vercel
1. Import the GitHub repo on the Hobby plan. `vercel.json` pins functions to `sfo1`, next to the database.
2. Add the variables from `.env.example` for Production and Preview. Mark `SUPABASE_SECRET_KEY` as sensitive.
3. Attach the domain.

### 5. Test on real phones before posting
- Sign in with your Stanford account. A personal Gmail must be refused.
- **Sign in with a 17-year-old frosh's account.** Google can block outside apps for school accounts marked under 18. If they see "Access blocked", email-code sign-in has to come back.
- Run the full survey on iPhone Safari and Android Chrome, then share and download the card.
- Open your `/r/<code>` link from a second account and confirm your count goes up.
- Delete a test account. Check `/admin`.

## Privacy rules the code keeps

- **Sign-in:** Stanford Google only. The database hook and RLS both check the email.
- **Your rows only:** each student can read and write only their own rows (RLS plus column grants). No endpoint returns anyone else's data.
- **What's shared:** referral counts are only ever your own. The public number is the class total of finished surveys.
- **Situationships and friend numbers:** off the card unless the student turns them on under their own card. The toggle isn't saved; it only changes the image they're about to share.
- **Delete my data** removes the login, and the database cascades every row. Raw answers are purged after winter quarter.
- **The secret key** can't read survey tables. Its only use is deleting a login.
- **No third-party scripts or trackers.** A strict CSP is set per request.

## Day-one metrics

`/admin` (only for emails listed in `ADMIN_EMAILS` and in `private.admins`) shows completion rate, shares per completer, referral chain depth, match opt-in rate, and completions per day. It shows counts only.

To see who finished (for emailing people their Wrapped), run this in the Supabase SQL Editor. It runs as the database owner, so it sees everyone; never put it in the app.

```sql
select u.raw_user_meta_data ->> 'full_name' as name, u.email, r.submitted_at, p.match_opt_in
  from public.responses r
  join public.participants p on p.pid = r.pid
  join auth.users u on u.id = p.user_id
 where r.submitted_at is not null
 order by r.submitted_at;
```
