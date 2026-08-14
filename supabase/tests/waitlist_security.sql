begin;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'waitlist_entries',
    'waitlist_persona_surveys',
    'waitlist_events',
    'waitlist_rate_limits'
  ]
  loop
    if not (
      select relrowsecurity
      from pg_class
      where oid = ('public.' || table_name)::regclass
    ) then
      raise exception 'RLS is not enabled on public.%', table_name;
    end if;

    if has_table_privilege('anon', 'public.' || table_name, 'select')
       or has_table_privilege('authenticated', 'public.' || table_name, 'select') then
      raise exception 'Public select privilege found on public.%', table_name;
    end if;
  end loop;
end;
$$;

do $$
begin
  if has_function_privilege(
    'anon',
    'public.unsubscribe_waitlist_token(text)',
    'execute'
  ) then
    raise exception 'anon can execute unsubscribe_waitlist_token';
  end if;

  if not has_function_privilege(
    'service_role',
    'public.unsubscribe_waitlist_token(text)',
    'execute'
  ) then
    raise exception 'service_role cannot execute unsubscribe_waitlist_token';
  end if;
end;
$$;

rollback;
