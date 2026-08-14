create extension if not exists pgcrypto with schema extensions;

create type public.waitlist_status as enum (
  'pending',
  'confirmed',
  'unsubscribed',
  'blocked'
);

create table public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  email_normalized text not null,
  status public.waitlist_status not null default 'pending',
  consent_version text not null,
  consent_recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmation_sent_at timestamptz,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  confirmation_token_hash text,
  confirmation_token_version integer not null default 1,
  confirmation_token_expires_at timestamptz,
  unsubscribe_token_hash text not null,
  survey_session_token_hash text,
  survey_session_expires_at timestamptz,
  source text,
  medium text,
  campaign text,
  content text,
  term text,
  landing_variant text not null default 'founding_waitlist_v1',
  referrer_code text,
  referral_code text not null default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  initial_referrer text,
  preferred_locale text,
  survey_completed_at timestamptz,
  interview_opt_in boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  constraint waitlist_email_is_normalized check (
    email_normalized = lower(btrim(email_normalized))
    and char_length(email_normalized) between 3 and 254
  ),
  constraint waitlist_confirmation_hash_shape check (
    confirmation_token_hash is null
    or confirmation_token_hash ~ '^[a-f0-9]{64}$'
  ),
  constraint waitlist_unsubscribe_hash_shape check (
    unsubscribe_token_hash ~ '^[a-f0-9]{64}$'
  ),
  constraint waitlist_session_hash_shape check (
    survey_session_token_hash is null
    or survey_session_token_hash ~ '^[a-f0-9]{64}$'
  )
);

create unique index waitlist_entries_email_unique
  on public.waitlist_entries (email_normalized);
create unique index waitlist_entries_confirmation_token_unique
  on public.waitlist_entries (confirmation_token_hash)
  where confirmation_token_hash is not null;
create unique index waitlist_entries_unsubscribe_token_unique
  on public.waitlist_entries (unsubscribe_token_hash);
create unique index waitlist_entries_session_token_unique
  on public.waitlist_entries (survey_session_token_hash)
  where survey_session_token_hash is not null;
create unique index waitlist_entries_referral_code_unique
  on public.waitlist_entries (referral_code);
create index waitlist_entries_status_created_idx
  on public.waitlist_entries (status, created_at desc);

create table public.waitlist_persona_surveys (
  waitlist_id uuid primary key references public.waitlist_entries(id) on delete cascade,
  current_role text not null,
  years_experience text not null,
  employment_status text not null,
  target_role text not null,
  country_of_residence text not null,
  target_countries text[] not null,
  applications_per_week text not null,
  hours_job_searching_per_week text not null,
  biggest_application_bottleneck text not null,
  preferred_mode text not null,
  job_search_urgency text not null,
  preferred_language text not null,
  research_interview_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint waitlist_survey_target_countries_not_empty check (
    cardinality(target_countries) between 1 and 8
  )
);

create table public.waitlist_events (
  id bigint generated always as identity primary key,
  waitlist_id uuid references public.waitlist_entries(id) on delete set null,
  event_type text not null,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index waitlist_events_waitlist_time_idx
  on public.waitlist_events (waitlist_id, occurred_at desc);

create table public.waitlist_rate_limits (
  key_hash text not null,
  window_started_at timestamptz not null,
  request_count integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (key_hash, window_started_at),
  constraint waitlist_rate_limit_hash_shape check (key_hash ~ '^[a-f0-9]{64}$'),
  constraint waitlist_rate_limit_positive check (request_count > 0)
);

create or replace function public.set_waitlist_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger waitlist_entries_updated_at
before update on public.waitlist_entries
for each row execute function public.set_waitlist_updated_at();

create trigger waitlist_persona_surveys_updated_at
before update on public.waitlist_persona_surveys
for each row execute function public.set_waitlist_updated_at();

create or replace function public.register_waitlist_signup(
  p_entry_id uuid,
  p_email_normalized text,
  p_consent_version text,
  p_confirmation_token_hash text,
  p_confirmation_token_version integer,
  p_confirmation_token_expires_at timestamptz,
  p_unsubscribe_token_hash text,
  p_ip_rate_key text,
  p_email_rate_key text,
  p_source text default null,
  p_medium text default null,
  p_campaign text default null,
  p_content text default null,
  p_term text default null,
  p_landing_variant text default 'founding_waitlist_v1',
  p_referrer_code text default null,
  p_initial_referrer text default null,
  p_preferred_locale text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns table (
  waitlist_id uuid,
  should_send boolean,
  outcome text,
  token_version integer
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_entry public.waitlist_entries%rowtype;
  v_ip_count integer;
  v_email_count integer;
  v_ip_window timestamptz;
  v_email_window timestamptz;
begin
  v_ip_window := date_trunc('hour', now())
    + floor(extract(minute from now()) / 15) * interval '15 minutes';
  v_email_window := date_trunc('hour', now());

  insert into public.waitlist_rate_limits as rate_limit (
    key_hash,
    window_started_at,
    request_count,
    updated_at
  ) values (
    p_ip_rate_key,
    v_ip_window,
    1,
    now()
  )
  on conflict (key_hash, window_started_at)
  do update set
    request_count = rate_limit.request_count + 1,
    updated_at = now()
  returning request_count into v_ip_count;

  insert into public.waitlist_rate_limits as rate_limit (
    key_hash,
    window_started_at,
    request_count,
    updated_at
  ) values (
    p_email_rate_key,
    v_email_window,
    1,
    now()
  )
  on conflict (key_hash, window_started_at)
  do update set
    request_count = rate_limit.request_count + 1,
    updated_at = now()
  returning request_count into v_email_count;

  if v_ip_count > 5 or v_email_count > 3 then
    insert into public.waitlist_events (event_type, metadata)
    values (
      'signup_rate_limited',
      jsonb_build_object('ip_limit', v_ip_count > 5, 'email_limit', v_email_count > 3)
    );

    return query select null::uuid, false, 'rate_limited'::text, null::integer;
    return;
  end if;

  select * into v_entry
  from public.waitlist_entries
  where email_normalized = p_email_normalized
  for update;

  if not found then
    begin
      insert into public.waitlist_entries (
        id,
        email_normalized,
        status,
        consent_version,
        consent_recorded_at,
        confirmation_token_hash,
        confirmation_token_version,
        confirmation_token_expires_at,
        unsubscribe_token_hash,
        source,
        medium,
        campaign,
        content,
        term,
        landing_variant,
        referrer_code,
        initial_referrer,
        preferred_locale,
        metadata
      ) values (
        p_entry_id,
        p_email_normalized,
        'pending',
        p_consent_version,
        now(),
        p_confirmation_token_hash,
        p_confirmation_token_version,
        p_confirmation_token_expires_at,
        p_unsubscribe_token_hash,
        p_source,
        p_medium,
        p_campaign,
        p_content,
        p_term,
        coalesce(p_landing_variant, 'founding_waitlist_v1'),
        p_referrer_code,
        p_initial_referrer,
        p_preferred_locale,
        coalesce(p_metadata, '{}'::jsonb)
      )
      returning * into v_entry;
    exception when unique_violation then
      select * into v_entry
      from public.waitlist_entries
      where email_normalized = p_email_normalized
      for update;
    end;
  end if;

  if v_entry.id = p_entry_id then
    insert into public.waitlist_events (waitlist_id, event_type)
    values (v_entry.id, 'signup_created');
    return query select v_entry.id, true, 'accepted'::text, v_entry.confirmation_token_version;
    return;
  end if;

  insert into public.waitlist_events (waitlist_id, event_type)
  values (v_entry.id, 'signup_repeated');

  if v_entry.status <> 'pending' then
    return query select v_entry.id, false, 'accepted'::text, v_entry.confirmation_token_version;
    return;
  end if;

  if v_entry.confirmation_sent_at is null then
    return query select v_entry.id, true, 'accepted'::text, v_entry.confirmation_token_version;
    return;
  end if;

  if v_entry.confirmation_sent_at <= now() - interval '60 seconds'
     and p_confirmation_token_version = v_entry.confirmation_token_version + 1 then
    update public.waitlist_entries
    set
      confirmation_token_hash = p_confirmation_token_hash,
      confirmation_token_version = p_confirmation_token_version,
      confirmation_token_expires_at = p_confirmation_token_expires_at,
      confirmation_sent_at = null,
      consent_version = p_consent_version,
      consent_recorded_at = now()
    where id = v_entry.id
    returning * into v_entry;

    insert into public.waitlist_events (waitlist_id, event_type)
    values (v_entry.id, 'confirmation_resend_requested');

    return query select v_entry.id, true, 'accepted'::text, v_entry.confirmation_token_version;
    return;
  end if;

  return query select v_entry.id, false, 'accepted'::text, v_entry.confirmation_token_version;
end;
$$;

create or replace function public.record_waitlist_confirmation_delivery(
  p_waitlist_id uuid,
  p_token_version integer,
  p_succeeded boolean,
  p_provider_message_id text default null,
  p_error_code text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_succeeded then
    update public.waitlist_entries
    set confirmation_sent_at = coalesce(confirmation_sent_at, now())
    where id = p_waitlist_id
      and confirmation_token_version = p_token_version;
  end if;

  insert into public.waitlist_events (waitlist_id, event_type, metadata)
  values (
    p_waitlist_id,
    case when p_succeeded then 'confirmation_email_sent' else 'confirmation_email_failed' end,
    jsonb_strip_nulls(jsonb_build_object(
      'provider_message_id', left(p_provider_message_id, 160),
      'error_code', left(p_error_code, 80),
      'token_version', p_token_version
    ))
  );
end;
$$;

create or replace function public.confirm_waitlist_token(
  p_token_hash text,
  p_session_token_hash text,
  p_session_expires_at timestamptz
)
returns table (
  outcome text,
  waitlist_id uuid,
  referral_code text,
  survey_completed_at timestamptz
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_entry public.waitlist_entries%rowtype;
begin
  select * into v_entry
  from public.waitlist_entries
  where confirmation_token_hash = p_token_hash
  for update;

  if not found or v_entry.status in ('blocked', 'unsubscribed') then
    return query select 'invalid'::text, null::uuid, null::text, null::timestamptz;
    return;
  end if;

  if v_entry.status = 'confirmed' then
    update public.waitlist_entries
    set
      survey_session_token_hash = p_session_token_hash,
      survey_session_expires_at = p_session_expires_at
    where id = v_entry.id;

    return query select 'already_confirmed'::text, v_entry.id, v_entry.referral_code, v_entry.survey_completed_at;
    return;
  end if;

  if v_entry.confirmation_token_expires_at is null
     or v_entry.confirmation_token_expires_at < now() then
    insert into public.waitlist_events (waitlist_id, event_type)
    values (v_entry.id, 'confirmation_token_expired');
    return query select 'expired'::text, v_entry.id, null::text, null::timestamptz;
    return;
  end if;

  update public.waitlist_entries
  set
    status = 'confirmed',
    confirmed_at = coalesce(confirmed_at, now()),
    survey_session_token_hash = p_session_token_hash,
    survey_session_expires_at = p_session_expires_at
  where id = v_entry.id
  returning * into v_entry;

  insert into public.waitlist_events (waitlist_id, event_type)
  values (v_entry.id, 'waitlist_confirmed');

  return query select 'confirmed'::text, v_entry.id, v_entry.referral_code, v_entry.survey_completed_at;
end;
$$;

create or replace function public.unsubscribe_waitlist_token(p_token_hash text)
returns table (outcome text)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_entry public.waitlist_entries%rowtype;
begin
  select * into v_entry
  from public.waitlist_entries
  where unsubscribe_token_hash = p_token_hash
  for update;

  if not found or v_entry.status = 'blocked' then
    return query select 'accepted'::text;
    return;
  end if;

  if v_entry.status <> 'unsubscribed' then
    update public.waitlist_entries
    set
      status = 'unsubscribed',
      unsubscribed_at = now(),
      survey_session_token_hash = null,
      survey_session_expires_at = null
    where id = v_entry.id;

    insert into public.waitlist_events (waitlist_id, event_type)
    values (v_entry.id, 'waitlist_unsubscribed');
  end if;

  return query select 'accepted'::text;
end;
$$;

create or replace function public.get_waitlist_session(p_session_token_hash text)
returns table (
  waitlist_id uuid,
  referral_code text,
  survey_completed_at timestamptz
)
language sql
security invoker
set search_path = ''
as $$
  select id, referral_code, survey_completed_at
  from public.waitlist_entries
  where survey_session_token_hash = p_session_token_hash
    and survey_session_expires_at > now()
    and status = 'confirmed'
  limit 1;
$$;

create or replace function public.complete_waitlist_survey(
  p_session_token_hash text,
  p_current_role text,
  p_years_experience text,
  p_employment_status text,
  p_target_role text,
  p_country_of_residence text,
  p_target_countries text[],
  p_applications_per_week text,
  p_hours_job_searching_per_week text,
  p_biggest_application_bottleneck text,
  p_preferred_mode text,
  p_job_search_urgency text,
  p_preferred_language text,
  p_research_interview_opt_in boolean
)
returns table (
  outcome text,
  referral_code text,
  survey_completed_at timestamptz
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_entry public.waitlist_entries%rowtype;
begin
  select * into v_entry
  from public.waitlist_entries
  where survey_session_token_hash = p_session_token_hash
    and survey_session_expires_at > now()
    and status = 'confirmed'
  for update;

  if not found then
    return query select 'invalid_session'::text, null::text, null::timestamptz;
    return;
  end if;

  insert into public.waitlist_persona_surveys (
    waitlist_id,
    current_role,
    years_experience,
    employment_status,
    target_role,
    country_of_residence,
    target_countries,
    applications_per_week,
    hours_job_searching_per_week,
    biggest_application_bottleneck,
    preferred_mode,
    job_search_urgency,
    preferred_language,
    research_interview_opt_in
  ) values (
    v_entry.id,
    p_current_role,
    p_years_experience,
    p_employment_status,
    p_target_role,
    p_country_of_residence,
    p_target_countries,
    p_applications_per_week,
    p_hours_job_searching_per_week,
    p_biggest_application_bottleneck,
    p_preferred_mode,
    p_job_search_urgency,
    p_preferred_language,
    p_research_interview_opt_in
  )
  on conflict (waitlist_id)
  do update set
    current_role = excluded.current_role,
    years_experience = excluded.years_experience,
    employment_status = excluded.employment_status,
    target_role = excluded.target_role,
    country_of_residence = excluded.country_of_residence,
    target_countries = excluded.target_countries,
    applications_per_week = excluded.applications_per_week,
    hours_job_searching_per_week = excluded.hours_job_searching_per_week,
    biggest_application_bottleneck = excluded.biggest_application_bottleneck,
    preferred_mode = excluded.preferred_mode,
    job_search_urgency = excluded.job_search_urgency,
    preferred_language = excluded.preferred_language,
    research_interview_opt_in = excluded.research_interview_opt_in;

  update public.waitlist_entries
  set
    survey_completed_at = now(),
    interview_opt_in = p_research_interview_opt_in,
    preferred_locale = p_preferred_language
  where id = v_entry.id
  returning * into v_entry;

  insert into public.waitlist_events (waitlist_id, event_type, metadata)
  values (
    v_entry.id,
    'persona_survey_completed',
    jsonb_build_object('research_interview_opt_in', p_research_interview_opt_in)
  );

  if p_research_interview_opt_in then
    insert into public.waitlist_events (waitlist_id, event_type)
    values (v_entry.id, 'research_interview_opted_in');
  end if;

  return query select 'completed'::text, v_entry.referral_code, v_entry.survey_completed_at;
end;
$$;

alter table public.waitlist_entries enable row level security;
alter table public.waitlist_persona_surveys enable row level security;
alter table public.waitlist_events enable row level security;
alter table public.waitlist_rate_limits enable row level security;

revoke all on table public.waitlist_entries from public, anon, authenticated;
revoke all on table public.waitlist_persona_surveys from public, anon, authenticated;
revoke all on table public.waitlist_events from public, anon, authenticated;
revoke all on table public.waitlist_rate_limits from public, anon, authenticated;
revoke all on sequence public.waitlist_events_id_seq from public, anon, authenticated;

grant select, insert, update on table public.waitlist_entries to service_role;
grant select, insert, update on table public.waitlist_persona_surveys to service_role;
grant select, insert on table public.waitlist_events to service_role;
grant select, insert, update, delete on table public.waitlist_rate_limits to service_role;
grant usage, select on sequence public.waitlist_events_id_seq to service_role;

revoke execute on function public.set_waitlist_updated_at() from public, anon, authenticated;
revoke execute on function public.register_waitlist_signup(uuid, text, text, text, integer, timestamptz, text, text, text, text, text, text, text, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.record_waitlist_confirmation_delivery(uuid, integer, boolean, text, text) from public, anon, authenticated;
revoke execute on function public.confirm_waitlist_token(text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.unsubscribe_waitlist_token(text) from public, anon, authenticated;
revoke execute on function public.get_waitlist_session(text) from public, anon, authenticated;
revoke execute on function public.complete_waitlist_survey(text, text, text, text, text, text, text[], text, text, text, text, text, text, boolean) from public, anon, authenticated;

grant execute on function public.register_waitlist_signup(uuid, text, text, text, integer, timestamptz, text, text, text, text, text, text, text, text, text, text, text, text, jsonb) to service_role;
grant execute on function public.record_waitlist_confirmation_delivery(uuid, integer, boolean, text, text) to service_role;
grant execute on function public.confirm_waitlist_token(text, text, timestamptz) to service_role;
grant execute on function public.unsubscribe_waitlist_token(text) to service_role;
grant execute on function public.get_waitlist_session(text) to service_role;
grant execute on function public.complete_waitlist_survey(text, text, text, text, text, text, text[], text, text, text, text, text, text, boolean) to service_role;

comment on table public.waitlist_entries is
  'Server-managed founding waitlist. No anon or authenticated access is granted.';
comment on column public.waitlist_entries.metadata is
  'Operational metadata only. Do not store analytics payloads or unbounded request bodies.';
comment on table public.waitlist_events is
  'PII-minimized audit trail keyed by waitlist entry ID.';
