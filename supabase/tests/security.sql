-- Frosh Fall Wrapped: database security test.
--
-- Paste into the Supabase SQL Editor and run, or: psql "$DATABASE_URL" -f supabase/tests/security.sql
-- Everything runs inside one transaction that is ROLLED BACK at the end, so it creates no
-- real users or rows. It impersonates students the same way the Data API does (role +
-- request.jwt.claims) and fails loudly on the first broken rule: "FAIL: <what>".
-- If you see "ALL CHECKS PASSED" as the last result, every rule below held.

begin;

-- ---------------------------------------------------------------- fixtures (as postgres)
create temp table t_users (name text primary key, id uuid not null, email text not null) on commit drop;
insert into t_users values
  ('a', gen_random_uuid(), 'ffwtest-a@stanford.edu'),
  ('b', gen_random_uuid(), 'ffwtest-b@stanford.edu'),
  ('d', gen_random_uuid(), 'ffwtest-d@stanford.edu'),
  ('x', gen_random_uuid(), 'ffwtest-x@gmail.com');

insert into auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select id, 'authenticated', 'authenticated', email,
       '{"provider":"google","providers":["google"]}'::jsonb, '{}'::jsonb, now(), now()
  from t_users;

-- Act as a user: sets the JWT claims PostgREST would set. Call as postgres, then SET ROLE.
create function pg_temp.claims(p_name text, p_amr text default 'oauth') returns void
language plpgsql as $$
declare u record;
begin
  select * into u from pg_temp.t_users where name = p_name;
  perform set_config('request.jwt.claims', jsonb_build_object(
    'sub', u.id, 'role', 'authenticated', 'aud', 'authenticated', 'email', u.email,
    'is_anonymous', false,
    'amr', jsonb_build_array(jsonb_build_object('method', p_amr, 'timestamp', 0)))::text, true);
end $$;

create function pg_temp.ok(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'FAIL: %', label; end if;
  raise notice 'PASS: %', label;
end $$;

-- ---------------------------------------------------------------- 1. auth hook
select pg_temp.ok(public.hook_before_user_created('{"user":{"email":"ffwtest-x@gmail.com","app_metadata":{"provider":"google"}}}') ? 'error',
                  'hook rejects a non-Stanford Google account');
select pg_temp.ok(public.hook_before_user_created('{"user":{"email":"someone@stanford.edu.evil.com","app_metadata":{"provider":"google"}}}') ? 'error',
                  'hook rejects a lookalike domain');
select pg_temp.ok(public.hook_before_user_created('{"user":{"email":"a+b@stanford.edu","app_metadata":{"provider":"google"}}}') ? 'error',
                  'hook rejects plus-aliases');
select pg_temp.ok(public.hook_before_user_created('{"user":{"email":"ffwtest-a@stanford.edu","app_metadata":{"provider":"email"}}}') ? 'error',
                  'hook rejects non-Google sign-up even with a Stanford email');
select pg_temp.ok(public.hook_before_user_created('{"user":{"email":"ffwtest-a@stanford.edu","app_metadata":{"provider":"google"}}}') = '{}'::jsonb,
                  'hook allows a Stanford Google account');

-- ---------------------------------------------------------------- 2. A joins (attests)
select pg_temp.claims('a');
set local role authenticated;
insert into public.participants (referred_by_code) values (null);
do $$ begin
  perform pg_temp.ok((select count(*) from public.participants) = 1, 'A sees exactly one participant row (own)');
  perform pg_temp.ok((select count(*) from public.responses) = 1, 'A has a responses row created for them');
end $$;
reset role;
select set_config('test.a_code', referral_code, true), set_config('test.a_pid', pid::text, true)
  from public.participants where user_id = (select id from t_users where name = 'a');

-- ---------------------------------------------------------------- 3. B joins via A's link
select pg_temp.claims('b');
set local role authenticated;
insert into public.participants (referred_by_code) values (current_setting('test.a_code'));
do $$ begin
  perform pg_temp.ok((select referred_by_code from public.participants) = current_setting('test.a_code'),
                     'a valid referral code is recorded');
  perform pg_temp.ok((select count(*) from public.participants) = 1, 'B cannot see A''s participant row');
  perform pg_temp.ok((select count(*) from public.responses) = 1, 'B cannot see A''s responses row');
  perform pg_temp.ok(public.my_referral_count() = 0, 'B''s referral count is only B''s (0)');
end $$;

-- Second attestation is refused (one row per user).
do $$ begin
  insert into public.participants (referred_by_code) values (null);
  raise exception 'FAIL: B could create a second participant row';
exception when unique_violation then perform pg_temp.ok(true, 'one participant row per user');
end $$;

-- ---------------------------------------------------------------- 4. B attacks A's rows
do $$ declare n int; begin
  update public.participants set match_opt_in = true where pid = current_setting('test.a_pid')::uuid;
  get diagnostics n = row_count;
  perform pg_temp.ok(n = 0, 'B cannot update A''s participant row');
  update public.responses set answers = '{"dorm":"branner"}' where pid = current_setting('test.a_pid')::uuid;
  get diagnostics n = row_count;
  perform pg_temp.ok(n = 0, 'B cannot update A''s answers');
end $$;

do $$ begin
  update public.participants set referral_code = 'aaaaaaaa';
  raise exception 'FAIL: referral_code was updatable';
exception when insufficient_privilege then perform pg_temp.ok(true, 'referral_code is not updatable');
end $$;

do $$ begin
  update public.participants set referred_by_code = null;
  raise exception 'FAIL: referred_by_code was updatable';
exception when insufficient_privilege then perform pg_temp.ok(true, 'referred_by_code is recorded once, never changed');
end $$;

do $$ begin
  update public.participants set share_count = 999;
  raise exception 'FAIL: share_count was directly updatable';
exception when insufficient_privilege then perform pg_temp.ok(true, 'share_count only changes through record_share()');
end $$;

do $$ begin
  delete from public.participants;
  raise exception 'FAIL: participants rows were deletable through the API';
exception when insufficient_privilege then perform pg_temp.ok(true, 'rows cannot be deleted through the API');
end $$;

do $$ begin
  perform public.admin_counts();
  raise exception 'FAIL: a non-admin could read admin_counts()';
exception when insufficient_privilege then perform pg_temp.ok(true, 'admin_counts() is admin-only');
end $$;

do $$ begin
  perform public.admin_distributions();
  raise exception 'FAIL: a non-admin could read admin_distributions()';
exception when insufficient_privilege then perform pg_temp.ok(true, 'admin_distributions() is admin-only');
end $$;

-- ---------------------------------------------------------------- 5. B's own writes
select public.save_answers('{"dorm":"branner","diningHalls":{"tried":["arrillaga"],"favorites":["arrillaga"],"other":"Late Night"}}',
                           'test', false);
do $$ begin
  perform pg_temp.ok((select answers ->> 'dorm' from public.responses) = 'branner', 'B can save own answers');
end $$;

do $$ begin
  perform public.save_answers('{"x":"' || repeat('a', 80) || '"}', 'test', false);
  raise exception 'FAIL: an oversized answer was accepted';
exception when check_violation then perform pg_temp.ok(true, 'answer values are length-bounded');
end $$;

do $$ begin
  perform public.save_answers('{"cafes":{"tried":["coho"],"notes":"free text"}}', 'test', false);
  raise exception 'FAIL: an unknown answer field was accepted';
exception when check_violation then perform pg_temp.ok(true, 'answers only take known fields');
end $$;

do $$ begin
  perform public.save_answers('{"cafes":{"tried":["<script>"]}}', 'test', false);
  raise exception 'FAIL: a malformed option id was accepted';
exception when check_violation then perform pg_temp.ok(true, 'option ids must be well-formed');
end $$;

-- Client can't backdate or move submitted_at.
update public.responses set submitted_at = '2000-01-01';
do $$ begin
  perform pg_temp.ok((select submitted_at from public.responses) > now() - interval '1 minute',
                     'submitted_at is set by the server, not the client');
end $$;
select public.save_answers('{}', 'test', true);
do $$ declare first timestamptz := (select submitted_at from public.responses); begin
  perform public.save_answers('{}', 'test', true);
  perform pg_temp.ok((select submitted_at from public.responses) = first, 'submitted_at is set once');
end $$;

select public.record_share();
select public.record_share();
do $$ begin
  perform pg_temp.ok((select share_count from public.participants) = 2, 'record_share() counts own shares');
end $$;
reset role;

-- ---------------------------------------------------------------- 6. counts
select pg_temp.claims('a');
set local role authenticated;
do $$ begin
  perform pg_temp.ok(public.my_referral_count() = 1, 'A sees their own referral count (1)');
  perform pg_temp.ok((select answers from public.responses) = '{}'::jsonb, 'A''s answers were untouched by B');
end $$;
reset role;

-- ---------------------------------------------------------------- 7. bad sessions
select pg_temp.claims('x');
set local role authenticated;
do $$ begin
  insert into public.participants (referred_by_code) values (null);
  raise exception 'FAIL: a non-Stanford session could join';
exception when insufficient_privilege then perform pg_temp.ok(true, 'non-Stanford sessions cannot join');
end $$;
reset role;

select pg_temp.claims('a', 'password');
set local role authenticated;
do $$ begin
  perform pg_temp.ok((select count(*) from public.participants) = 0, 'password sessions see nothing');
end $$;
reset role;

set local role anon;
do $$ begin
  perform 1 from public.participants;
  raise exception 'FAIL: anon could read participants';
exception when insufficient_privilege then perform pg_temp.ok(true, 'signed-out visitors cannot read tables');
end $$;
reset role;

set local role service_role;
do $$ begin
  perform 1 from public.responses;
  raise exception 'FAIL: service_role could read answers';
exception when insufficient_privilege then perform pg_temp.ok(true, 'a leaked secret key cannot dump answers');
end $$;
reset role;

-- ---------------------------------------------------------------- 8. closed survey
update private.settings set survey_closes_at = now() - interval '1 minute';
select pg_temp.claims('b');
set local role authenticated;
do $$ begin
  perform public.save_answers('{"dorm":"crothers"}', 'test', false);
  raise exception 'FAIL: answers were writable after close';
exception when insufficient_privilege then perform pg_temp.ok(true, 'answers lock when the survey closes');
end $$;
reset role;
select pg_temp.claims('d');
set local role authenticated;
do $$ begin
  insert into public.participants (referred_by_code) values (null);
  raise exception 'FAIL: someone could join after close';
exception when insufficient_privilege then perform pg_temp.ok(true, 'nobody new can join after close');
end $$;
reset role;

-- ---------------------------------------------------------------- 9. delete my data
delete from auth.users where id = (select id from t_users where name = 'a');
select pg_temp.ok(not exists (select 1 from public.participants where pid = current_setting('test.a_pid')::uuid),
                  'deleting the login removes the participant row');
select pg_temp.ok(not exists (select 1 from public.responses where pid = current_setting('test.a_pid')::uuid),
                  'deleting the login removes the answers');
select pg_temp.ok((select referred_by_code from public.participants
                    where user_id = (select id from t_users where name = 'b')) is null,
                  'deleting the referrer clears the link to them');

rollback;

select 'ALL CHECKS PASSED (nothing was saved)' as result;
