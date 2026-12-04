-- Frosh Fall Wrapped — answer distributions for /admin.
-- Run once in the Supabase SQL Editor after the init migration. Safe to re-run.
--
-- Aggregates only, completers only: per question, how many answered or skipped, and how many
-- picked (or starred) each answer id. Checklist free text ("Something else?") is never
-- returned; only how many people typed something. Same gate as admin_counts().

begin;

create or replace function public.admin_distributions()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not (private.session_ok() and exists (
            select 1 from private.admins a where a.email = lower(auth.jwt() ->> 'email'))) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  with kv as (
    select e.key as q, e.value as v
      from public.responses r
     cross join lateral jsonb_each(r.answers) e
     where r.submitted_at is not null
  ),
  totals as (
    select q,
           count(*) filter (where jsonb_typeof(v) <> 'null') as answered,
           count(*) filter (where jsonb_typeof(v) = 'null') as skipped,
           count(*) filter (where jsonb_typeof(v) = 'object'
                              and nullif(btrim(v ->> 'other'), '') is not null) as other,
           count(*) filter (where jsonb_typeof(v) = 'object'
                              and coalesce(jsonb_array_length(
                                    case when jsonb_typeof(v -> 'tried') = 'array' then v -> 'tried' end), 0) = 0
                              and nullif(btrim(v ->> 'other'), '') is null) as none
      from kv
     group by q
  ),
  ids as (
    select q, 'picks' as kind, v #>> '{}' as id from kv where jsonb_typeof(v) = 'string'
    union all
    select kv.q, 'picks', t.id
      from kv cross join lateral jsonb_array_elements_text(
             case when jsonb_typeof(kv.v -> 'tried') = 'array' then kv.v -> 'tried' else '[]'::jsonb end) t(id)
     where jsonb_typeof(kv.v) = 'object'
    union all
    select kv.q, 'stars', t.id
      from kv cross join lateral jsonb_array_elements_text(
             case when jsonb_typeof(kv.v -> 'favorites') = 'array' then kv.v -> 'favorites' else '[]'::jsonb end) t(id)
     where jsonb_typeof(kv.v) = 'object'
  ),
  counted as (
    select q, kind, jsonb_object_agg(id, n) as counts
      from (select q, kind, id, count(*) as n from ids group by q, kind, id) c
     group by q, kind
  )
  select jsonb_build_object(
           'submitted', (select count(*) from public.responses where submitted_at is not null),
           'questions', coalesce(jsonb_object_agg(t.q, jsonb_build_object(
               'answered', t.answered,
               'skipped',  t.skipped,
               'none',     t.none,
               'other',    t.other,
               'picks', coalesce((select c.counts from counted c where c.q = t.q and c.kind = 'picks'), '{}'::jsonb),
               'stars', coalesce((select c.counts from counted c where c.q = t.q and c.kind = 'stars'), '{}'::jsonb))),
             '{}'::jsonb),
           'as_of', now())
    into result
    from totals t;

  return result;
end $$;

revoke all on function public.admin_distributions() from public, anon, authenticated, service_role;
grant execute on function public.admin_distributions() to authenticated;

commit;

-- Make the API see the new function right away.
notify pgrst, 'reload schema';
