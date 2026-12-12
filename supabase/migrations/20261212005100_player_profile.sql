-- Stage 1 only: hosted Auth identity + private account profile and shared preferences.
-- Do not apply automatically to a live project.
begin;
create schema if not exists account_private;
revoke all on schema account_private from public, anon, authenticated;
create table account_private.profile (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 24 and nickname !~ '[[:cntrl:]<>]'),
  avatar_id text not null check (avatar_id in ('default','leaf','bolt','flask','star')),
  language text not null default 'en' check (language in ('en','zh')),
  volume smallint not null default 7 check (volume between 0 and 10),
  screen_shake boolean not null default true,
  damage_numbers boolean not null default true,
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table account_private.profile enable row level security;
revoke all on table account_private.profile from public, anon, authenticated;
-- No direct client policies: all API access is through the three fixed-schema RPCs.
create function account_private.verified_id() returns uuid
language plpgsql stable security definer set search_path = ''
as $$
declare requested uuid:=auth.uid(); verified uuid;
begin
  select u.id into verified from auth.users u where u.id=requested and u.email_confirmed_at is not null;
  if verified is null then raise exception using errcode='42501',message='account_auth_required'; end if;
  return verified;
end $$;
create function account_private.check_profile(p_nickname text,p_avatar_id text) returns void
language plpgsql immutable set search_path = ''
as $$
begin
  if p_nickname is null or char_length(p_nickname) not between 2 and 24 or p_nickname ~ '[[:cntrl:]<>]'
     or p_avatar_id is null or p_avatar_id not in ('default','leaf','bolt','flask','star') then
    raise exception using errcode='22023',message='account_bad_profile';
  end if;
end $$;
create function public.account_v1_get() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare who uuid:=account_private.verified_id(); result jsonb;
begin
  select jsonb_build_object(
    'schemaVersion',1, 'userId',p.user_id, 'nickname',p.nickname, 'avatarId',p.avatar_id,
    'registeredAt',u.created_at, 'lastLoginAt',u.last_sign_in_at,
    'revision',p.revision::text,'updatedAt',p.updated_at,
    'settings',jsonb_build_object('language',p.language,'volume',p.volume,'screenShake',p.screen_shake,'damageNumbers',p.damage_numbers)
  ) into result from account_private.profile p join auth.users u on u.id=p.user_id where p.user_id=who;
  return result;
end $$;
create function public.account_v1_setup(p_nickname text,p_avatar_id text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare who uuid:=account_private.verified_id(); name text:=btrim(p_nickname);
begin
  perform account_private.check_profile(name,p_avatar_id);
  insert into account_private.profile(user_id,nickname,avatar_id) values(who,name,p_avatar_id)
    on conflict (user_id) do nothing;
  return public.account_v1_get();
end $$;
create function public.account_v1_update(
 p_expected_revision text,p_nickname text,p_avatar_id text,p_language text,p_volume integer,
 p_screen_shake boolean,p_damage_numbers boolean
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare who uuid:=account_private.verified_id(); name text:=btrim(p_nickname); prior bigint; current_row jsonb;
begin
  perform account_private.check_profile(name,p_avatar_id);
  if p_expected_revision is null or p_expected_revision !~ '^[1-9][0-9]{0,17}$'
     or p_language is null or p_language not in ('en','zh')
     or p_volume is null or p_volume not between 0 and 10
     or p_screen_shake is null or p_damage_numbers is null then
    raise exception using errcode='22023', message='account_bad_settings';
  end if;
  prior:=p_expected_revision::bigint;
  update account_private.profile set
    nickname=name, avatar_id=p_avatar_id, language=p_language, volume=p_volume,
    screen_shake=p_screen_shake,damage_numbers=p_damage_numbers, revision=revision+1,updated_at=clock_timestamp()
    where user_id=who and revision=prior;
  if found then
    return jsonb_build_object('status','saved','account',public.account_v1_get());
  end if;
  current_row:=public.account_v1_get();
  if current_row is null then return jsonb_build_object('status','not_initialized'); end if;
  return jsonb_build_object('status','conflict','account',current_row);
end $$;
revoke all on function account_private.verified_id() from public, anon, authenticated;
revoke all on function account_private.check_profile(text,text) from public, anon, authenticated;
revoke all on function public.account_v1_get() from public, anon, authenticated;
revoke all on function public.account_v1_setup(text,text) from public, anon, authenticated;
revoke all on function public.account_v1_update(text,text,text,text,integer,boolean,boolean) from public, anon, authenticated;
grant execute on function public.account_v1_get() to authenticated;
grant execute on function public.account_v1_setup(text,text) to authenticated;
grant execute on function public.account_v1_update(text,text,text,text,integer,boolean,boolean) to authenticated;
commit;
