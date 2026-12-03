-- Frosh Fall Wrapped: schema, RLS, grants, triggers, functions, auth hook.
-- Fresh project only. Run as postgres (SQL editor or `npx supabase db push`).
--
-- Security model: the database is the boundary. Every browser holds the publishable
-- key and its own JWT, so RLS + column grants + triggers + CHECK constraints are what
-- guarantee "own rows only" and "immutable fields". App-side validation is for quality.
--
-- After running: insert your admin email (never commit it):
--   insert into private.admins (email) values ('you@stanford.edu');
-- Keep private.settings in sync with config/survey.ts `dates`.

begin;

-- 0. Extensions, private schema, default-privilege hardening -----------------------
create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;  -- never add to the Data API's exposed schemas
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, supabase_auth_admin;
grant usage on schema public to supabase_auth_admin;

-- Supabase auto-grants new public objects to anon/authenticated. Stop that, so anything
-- added later (aggregates, matches) is private until explicitly granted.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;

-- 1. Private settings + admin allowlist ---------------------------------------------
create table private.settings (
  id               boolean primary key default true check (id),  -- singleton
  survey_closes_at timestamptz not null,
  raw_purge_at     timestamptz not null,
  check (raw_purge_at > survey_closes_at)
);
insert into private.settings (survey_closes_at, raw_purge_at) values
  ('2026-12-12 07:59:00+00',   -- Fri Dec 11 2026, 11:59pm PT (end of finals week)
   '2027-03-20 07:00:00+00');  -- Sat Mar 20 2027, 12:00am PT (after last day of winter quarter)

create table private.admins (
  email text primary key check (email = lower(btrim(email)))
);

alter table private.settings enable row level security;
alter table private.admins enable row level security;
revoke all on private.settings, private.admins from public, anon, authenticated, service_role;

-- 2. Pure helpers -----------------------------------------------------------------------
-- Exactly <id>@stanford.edu. No '+' aliases, no subdomains, no lookalikes.
create function private.is_allowed_email(p_email text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(lower(btrim(p_email)) ~ '^[a-z0-9][a-z0-9._-]{0,63}@stanford\.edu$', false)
$$;

-- Defense in depth: holds even if the auth hook were misconfigured, a user were created
-- via the admin API, or someone pre-registered a victim's address with a password.
create function private.session_ok()
returns boolean language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'role', '') = 'authenticated'
     and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
     and private.is_allowed_email(auth.jwt() ->> 'email')
     and not (coalesce(auth.jwt() -> 'amr', '[]'::jsonb) @> '[{"method":"password"}]'::jsonb)
$$;

-- Structural bound on answers:
--   top level: { questionId: null | string(<=64) | { tried|favorites: [ids], other: string(<=40) } }
create function private.answers_ok(a jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare k text; v jsonb; k2 text; v2 jsonb;
begin
  if a is null or jsonb_typeof(a) <> 'object' or octet_length(a::text) > 16000 then
    return false;
  end if;
  for k, v in select e.key, e.value from jsonb_each(a) e loop
    if k !~ '^[A-Za-z0-9_]{1,40}$' then return false; end if;
    case jsonb_typeof(v)
      when 'null' then null;
      when 'string' then
        if char_length(v #>> '{}') > 64 or (v #>> '{}') ~ '[[:cntrl:]]' then return false; end if;
      when 'object' then
        for k2, v2 in select e.key, e.value from jsonb_each(v) e loop
          if k2 not in ('tried', 'favorites', 'other') then return false; end if;
          case jsonb_typeof(v2)
            when 'null' then null;
            when 'string' then
              if k2 <> 'other' or char_length(v2 #>> '{}') > 40 or (v2 #>> '{}') ~ '[[:cntrl:]]' then
                return false;
              end if;
            when 'array' then
              if k2 = 'other' or jsonb_array_length(v2) > 250 or exists (
                   select 1 from jsonb_array_elements(v2) x
                    where jsonb_typeof(x) <> 'string'
                       or (x #>> '{}') !~ '^[a-z0-9][a-z0-9_-]{0,63}$') then
                return false;
              end if;
            else return false;
          end case;
        end loop;
      else return false;
    end case;
  end loop;
  return true;
end $$;

-- 3. Tables -----------------------------------------------------------------------------
create table public.participants (
  pid               uuid        primary key default gen_random_uuid(),
  user_id           uuid        not null unique references auth.users (id) on delete cascade,
  class_attested_at timestamptz not null default now(),  -- row creation IS the attestation
  referral_code     text        not null unique,
  referred_by_code  text        references public.participants (referral_code) on delete set null,
  match_opt_in      boolean     not null default false,
  match_first_name  text,
  share_count       integer     not null default 0,      -- share/copy taps; feeds "shares per completer"
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint referral_code_format    check (referral_code ~ '^[0-9a-hjkmnp-tv-z]{8}$'),
  constraint referred_by_format      check (referred_by_code is null or referred_by_code ~ '^[0-9a-hjkmnp-tv-z]{8}$'),
  constraint referred_by_not_self    check (referred_by_code is distinct from referral_code),
  constraint match_first_name_needs_opt check (match_first_name is null or match_opt_in),
  constraint share_count_range      check (share_count between 0 and 1000),
  constraint match_first_name_format check (match_first_name is null or match_first_name ~ '^[[:alpha:]][[:alpha:] .''-]{0,29}$')
);
create index participants_referred_by_idx on public.participants (referred_by_code)
  where referred_by_code is not null;

create table public.responses (
  pid            uuid        primary key references public.participants (pid) on delete cascade,
  answers        jsonb       not null default '{}'::jsonb,
  config_version text,
  submitted_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint answers_shape           check (private.answers_ok(answers)),
  constraint config_version_format   check (config_version is null or config_version ~ '^[A-Za-z0-9._-]{1,32}$'),
  constraint submitted_needs_version check (submitted_at is null or config_version is not null)
);

-- 4. Table-dependent helpers (security definer; private schema = not RPC-callable) ---
create function private.my_pid()
returns uuid language sql stable security definer set search_path = '' as $$
  select p.pid from public.participants p
   where p.user_id = auth.uid() and p.class_attested_at is not null
$$;

create function private.survey_open()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select now() < s.survey_closes_at from private.settings s), false)
$$;

create function private.new_referral_code()
returns text language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := '0123456789abcdefghjkmnpqrstvwxyz';  -- 32 symbols, no i l o u
  b bytea; code text;
begin
  loop
    b := extensions.gen_random_bytes(8);
    code := '';
    for i in 0..7 loop
      code := code || substr(alphabet, (get_byte(b, i) & 31) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.participants p where p.referral_code = code);
  end loop;
  return code;
end $$;

-- 5. Triggers -----------------------------------------------------------------------------
create function private.participants_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_ref text;
begin
  if auth.uid() is null then
    raise exception 'participants are created by their own user' using errcode = '42501';
  end if;
  new.user_id           := auth.uid();
  new.pid               := gen_random_uuid();
  new.class_attested_at := now();
  new.match_opt_in      := false;
  new.match_first_name  := null;
  new.created_at        := now();
  new.updated_at        := now();
  new.referral_code     := private.new_referral_code();

  v_ref := lower(btrim(new.referred_by_code));
  if v_ref is not null
     and v_ref ~ '^[0-9a-hjkmnp-tv-z]{8}$'
     and v_ref <> new.referral_code
     and exists (select 1 from public.participants p where p.referral_code = v_ref) then
    new.referred_by_code := v_ref;
  else
    new.referred_by_code := null;  -- silently drop invalid / unknown / self codes
  end if;
  return new;
end $$;

create function private.participants_before_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.pid               is distinct from old.pid
  or new.user_id           is distinct from old.user_id
  or new.referral_code     is distinct from old.referral_code
  or new.class_attested_at is distinct from old.class_attested_at
  or new.created_at        is distinct from old.created_at
  or (new.referred_by_code is distinct from old.referred_by_code and new.referred_by_code is not null)
  then
    raise exception 'immutable participant column' using errcode = '42501';
  end if;  -- nulling referred_by_code is allowed: that's ON DELETE SET NULL
  if not new.match_opt_in then new.match_first_name := null; end if;
  new.match_first_name := nullif(btrim(new.match_first_name), '');
  new.updated_at := now();
  return new;
end $$;

create function private.participants_after_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.responses (pid) values (new.pid);
  return null;
end $$;

create function private.responses_before_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.pid is distinct from old.pid or new.created_at is distinct from old.created_at then
    raise exception 'immutable column' using errcode = '42501';
  end if;
  if old.submitted_at is not null then
    new.submitted_at := old.submitted_at;  -- set once
  elsif new.submitted_at is not null then
    new.submitted_at := now();             -- server time, never client time
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger participants_before_insert before insert on public.participants
  for each row execute function private.participants_before_insert();
create trigger participants_before_update before update on public.participants
  for each row execute function private.participants_before_update();
create trigger participants_after_insert after insert on public.participants
  for each row execute function private.participants_after_insert();
create trigger responses_before_update before update on public.responses
  for each row execute function private.responses_before_update();

-- 6. RLS ---------------------------------------------------------------------------------
alter table public.participants enable row level security;
alter table public.responses enable row level security;

create policy participants_select_own on public.participants for select to authenticated
  using (user_id = (select auth.uid()) and (select private.session_ok()));
create policy participants_insert_own on public.participants for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.session_ok())
              and (select private.survey_open()));
create policy participants_update_own on public.participants for update to authenticated
  using      (user_id = (select auth.uid()) and (select private.session_ok()))
  with check (user_id = (select auth.uid()) and (select private.session_ok()));
-- No DELETE policy: deletion happens only by deleting the auth user (cascade).

create policy responses_select_own on public.responses for select to authenticated
  using (pid = (select private.my_pid()) and (select private.session_ok()));
create policy responses_update_own on public.responses for update to authenticated
  using      (pid = (select private.my_pid()) and (select private.session_ok()))
  with check (pid = (select private.my_pid()) and (select private.session_ok())
              and (select private.survey_open()));

-- 7. Public RPCs ---------------------------------------------------------------------------
-- Only the caller's own count. Who-referred-whom is never returned.
create function public.my_referral_count()
returns integer language sql stable security definer set search_path = '' as $$
  select case when private.session_ok() then (
    select count(*)::int from public.participants p
     where p.referred_by_code = (select me.referral_code from public.participants me
                                  where me.user_id = auth.uid())
  ) else 0 end
$$;

-- Atomic merge so concurrent autosaves can't lose each other's keys. Runs as the caller (RLS applies).
create function public.save_answers(p_patch jsonb, p_config_version text, p_submit boolean default false)
returns timestamptz language sql volatile security invoker set search_path = '' as $$
  update public.responses r
     set answers        = r.answers || p_patch,
         config_version = p_config_version,
         submitted_at   = case when p_submit then now() else r.submitted_at end
   where r.pid = (select private.my_pid())
  returning r.updated_at
$$;

create function public.survey_closes_at()
returns timestamptz language sql stable security definer set search_path = '' as $$
  select s.survey_closes_at from private.settings s
$$;

-- The public "Get us to 500" meter: one aggregate number (submitted surveys), nothing per person.
create function public.class_count()
returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.responses r where r.submitted_at is not null
$$;

-- One tap on Share / Copy link. Bounded, own row only; no column grant, so this is the only way in.
create function public.record_share()
returns void language sql volatile security definer set search_path = '' as $$
  update public.participants p
     set share_count = least(p.share_count + 1, 1000)
   where p.user_id = auth.uid() and private.session_ok()
$$;

-- Counts only. Re-checks the admin allowlist inside the database.
create function public.admin_counts()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not (private.session_ok() and exists (
            select 1 from private.admins a where a.email = lower(auth.jwt() ->> 'email'))) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'participants',        (select count(*) from public.participants),
    'started',             (select count(*) from public.responses where answers <> '{}'::jsonb),
    'submitted',           (select count(*) from public.responses where submitted_at is not null),
    'match_opt_in',        (select count(*) from public.participants where match_opt_in),
    'joined_via_referral', (select count(*) from public.participants where referred_by_code is not null),
    'submitted_opted_in',  (select count(*) from public.participants p join public.responses r using (pid)
                              where r.submitted_at is not null and p.match_opt_in),
    'shares_total',        (select coalesce(sum(share_count), 0) from public.participants),
    'completers_shared',   (select count(*) from public.participants p join public.responses r using (pid)
                              where r.submitted_at is not null and p.share_count > 0),
    -- How far referral chains travel: participants per hop from someone who came in directly.
    'referral_depth',      (with recursive chain as (
                              select p.referral_code, 0 as depth from public.participants p
                               where p.referred_by_code is null
                              union all
                              select c.referral_code, chain.depth + 1 from public.participants c
                                join chain on c.referred_by_code = chain.referral_code
                            )
                            select coalesce(jsonb_object_agg(depth::text, n order by depth), '{}'::jsonb)
                              from (select depth, count(*) n from chain group by depth) t),
    'submitted_by_day',    (select coalesce(jsonb_object_agg(d, n order by d), '{}'::jsonb) from (
                              select to_char(submitted_at at time zone 'America/Los_Angeles', 'YYYY-MM-DD') d,
                                     count(*) n
                                from public.responses where submitted_at is not null group by 1) t),
    'as_of',               now());
end $$;

-- 8. Auth hook: Before User Created ------------------------------------------------------
-- Enable in Dashboard → Authentication → Hooks → "Before User Created" → this function.
create function public.hook_before_user_created(event jsonb)
returns jsonb language plpgsql stable set search_path = '' as $$
begin
  -- Google sign-in only, and only @stanford.edu accounts. Also disable every other provider
  -- in the dashboard; this check is the backstop if one gets turned on by mistake.
  if private.is_allowed_email(event -> 'user' ->> 'email')
     and coalesce(event -> 'user' -> 'app_metadata' ->> 'provider', 'google') = 'google' then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object(
    'message', 'Use your @stanford.edu Google account.', 'http_code', 403));
end $$;

-- 9. Raw-data purge (end of winter quarter) ---------------------------------------------
create function private.purge_raw_data()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if now() < (select s.raw_purge_at from private.settings s) then
    raise exception 'raw_purge_at not reached';
  end if;
  truncate public.responses, public.participants;
end $$;

-- 10. Grants -------------------------------------------------------------------------------
-- service_role loses table access too: a leaked secret key can't dump answers via the Data API.
revoke all on public.participants, public.responses from public, anon, authenticated, service_role;

grant select                                         on public.participants to authenticated;
grant insert (referred_by_code)                      on public.participants to authenticated;
grant update (match_opt_in, match_first_name)        on public.participants to authenticated;
grant select                                         on public.responses    to authenticated;
grant update (answers, config_version, submitted_at) on public.responses    to authenticated;

revoke all on function
  private.is_allowed_email(text), private.session_ok(), private.answers_ok(jsonb),
  private.my_pid(), private.survey_open(), private.new_referral_code(),
  private.participants_before_insert(), private.participants_before_update(),
  private.participants_after_insert(), private.responses_before_update(),
  private.purge_raw_data()
from public, anon, authenticated, service_role;

-- Needed by RLS policies / CHECK constraints evaluated as the caller.
grant execute on function
  private.is_allowed_email(text), private.session_ok(), private.answers_ok(jsonb),
  private.my_pid(), private.survey_open()
to authenticated;
grant execute on function private.is_allowed_email(text) to supabase_auth_admin;

revoke all on function
  public.my_referral_count(), public.save_answers(jsonb, text, boolean),
  public.survey_closes_at(), public.class_count(), public.record_share(), public.admin_counts(),
  public.hook_before_user_created(jsonb)
from public, anon, authenticated, service_role;

grant execute on function
  public.my_referral_count(), public.save_answers(jsonb, text, boolean), public.record_share(),
  public.admin_counts()
to authenticated;
grant execute on function public.survey_closes_at() to anon, authenticated;
grant execute on function public.class_count() to authenticated;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;

commit;

-- 11. Run separately after enabling Integrations → Cron. Backup trigger for the purge.
-- select cron.schedule('ffw-purge-raw', '5 7 20 3 *', $$select private.purge_raw_data()$$);
-- After it runs:  select cron.unschedule('ffw-purge-raw');
-- Then delete the logins (emails) too, in the SQL Editor:  delete from auth.users;
-- Verify:  select count(*) from auth.users;  -- expect 0
