-- Only non-economic preferences can leave a legacy guest save in v1.
begin;
alter table account_private.profile add column guest_settings_imported_at timestamptz;
create function account_private.validate_guest_settings(p_version integer,p_settings jsonb) returns void
language plpgsql immutable set search_path=''
as $$
begin
  if p_version is distinct from 1 or p_settings is null or jsonb_typeof(p_settings) <> 'object' then
    raise exception using errcode='22023',message='account_guest_unsupported';
  end if;
  if not (p_settings ?& array['language','volume','screenShake','damageNumbers'])
    or (p_settings - array['language','volume','screenShake','damageNumbers']) <> '{}'::jsonb
    or jsonb_typeof(p_settings->'language') <> 'string'
    or coalesce(p_settings->>'language','') not in ('en','zh')
    or jsonb_typeof(p_settings->'volume') <> 'number' or coalesce(p_settings->>'volume','') !~ '^(10|[0-9])$'
    or jsonb_typeof(p_settings->'screenShake') <> 'boolean'
    or jsonb_typeof(p_settings->'damageNumbers') <> 'boolean'
  then raise exception using errcode='22023',message='account_guest_bad_settings';
  end if;
end $$;
create function public.account_v1_guest_preview(p_version integer,p_settings jsonb) returns jsonb
language plpgsql stable security definer set search_path=''
as $$
declare who uuid:=account_private.verified_id(); current_row jsonb; imported timestamptz;
begin
  perform account_private.validate_guest_settings(p_version,p_settings);
  current_row:=public.account_v1_get();
  if current_row is null then return jsonb_build_object('status','not_initialized'); end if;
  select p.guest_settings_imported_at into imported from account_private.profile p where p.user_id=who;
  return jsonb_build_object('status',case when imported is null then 'preview' else 'already_imported' end,
    'revision',current_row->'revision','current',current_row->'settings','incoming',p_settings);
end $$;
create function public.account_v1_guest_apply(p_version integer,p_settings jsonb,p_expected_revision text,p_confirm boolean) returns jsonb
language plpgsql security definer set search_path=''
as $$
declare who uuid:=account_private.verified_id(); current_row jsonb; imported timestamptz;
begin
  perform account_private.validate_guest_settings(p_version,p_settings);
  if p_confirm is distinct from true then raise exception using errcode='22023', message='account_guest_confirmation_required'; end if;
  if p_expected_revision is null or p_expected_revision !~ '^[1-9][0-9]{0,17}$' then
    raise exception using errcode='22023',message='account_bad_revision';
  end if;
  update account_private.profile set language=p_settings->>'language',volume=(p_settings->>'volume')::integer,
    screen_shake=(p_settings->>'screenShake')::boolean,damage_numbers=(p_settings->>'damageNumbers')::boolean,
    guest_settings_imported_at=clock_timestamp(),updated_at=clock_timestamp(),revision=revision+1
    where user_id=who and revision=p_expected_revision::bigint and guest_settings_imported_at is null;
  if found then return jsonb_build_object('status','imported','account',public.account_v1_get()); end if;
  current_row:=public.account_v1_get();
  if current_row is null then return jsonb_build_object('status','not_initialized'); end if;
  select p.guest_settings_imported_at into imported from account_private.profile p where p.user_id=who;
  return jsonb_build_object('status',case when imported is null then 'conflict' else 'already_imported' end,'account',current_row);
end $$;
revoke all on function account_private.validate_guest_settings(integer,jsonb) from public, anon, authenticated;
revoke all on function public.account_v1_guest_preview(integer,jsonb) from public, anon, authenticated;
revoke all on function public.account_v1_guest_apply(integer,jsonb,text,boolean) from public, anon, authenticated;
grant execute on function public.account_v1_guest_preview(integer,jsonb) to authenticated;
grant execute on function public.account_v1_guest_apply(integer,jsonb,text,boolean) to authenticated;
commit;
