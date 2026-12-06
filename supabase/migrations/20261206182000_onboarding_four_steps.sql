-- =====================================================================
-- Onboarding 4 adım: 1) cinsiyet 2) doğum tarihi 3) avatar + ad +
-- kullanıcı adı 4) il/ilçe. Telefon şimdilik onboarding'de yok
-- (profile_private.phone sütunu opsiyonel olarak duruyor).
-- Tüm adımlar istemcide tutulur, 4. adımın sonunda tek RPC ile kaydedilir.
-- =====================================================================

drop function if exists public.complete_onboarding(text, text, public.gender, date, text, smallint, integer, text);

create function public.complete_onboarding(
  p_gender       public.gender,    -- adım 1
  p_birth_date   date,             -- adım 2
  p_avatar_url   text,             -- adım 3
  p_display_name text,             -- adım 3
  p_username     text,             -- adım 3
  p_province_id  smallint,         -- adım 4
  p_district_id  integer           -- adım 4
)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_result public.profiles;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if p_gender is null then
    raise exception 'gender_required' using errcode = '22023';
  end if;
  if p_birth_date is null then
    raise exception 'birth_date_required' using errcode = '22023';
  end if;
  if p_avatar_url is null or p_avatar_url !~ '^https://' then
    raise exception 'avatar_required' using errcode = '22023';
  end if;
  if p_display_name is null or btrim(p_display_name) = '' then
    raise exception 'display_name_required' using errcode = '22023';
  end if;
  if p_username is null or btrim(p_username) = '' then
    raise exception 'username_required' using errcode = '22023';
  end if;
  if p_province_id is null or p_district_id is null then
    raise exception 'location_required' using errcode = '22023';
  end if;

  -- Format / 18 yaş / il-ilçe uyumu tablo kısıtları ve trigger'lar tarafından doğrulanır.
  update public.profile_private
     set birth_date  = p_birth_date,
         province_id = p_province_id,
         district_id = p_district_id
   where id = v_uid;

  update public.profiles
     set gender                  = p_gender,
         avatar_url              = p_avatar_url,
         display_name            = btrim(p_display_name),
         username                = lower(btrim(p_username)),
         onboarding_completed_at = coalesce(onboarding_completed_at, now())
   where id = v_uid
  returning * into v_result;

  if v_result.id is null then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;

  return v_result;
end;
$$;

revoke execute on function public.complete_onboarding(public.gender, date, text, text, text, smallint, integer) from public, anon;
grant  execute on function public.complete_onboarding(public.gender, date, text, text, text, smallint, integer) to authenticated;

-- ---------------------------------------------------------------------
-- Adım 3: kullanıcı adı anlık kontrolü
-- 'ok' | 'invalid' | 'taken'  (kullanıcının kendi mevcut adı 'ok' döner)
-- ---------------------------------------------------------------------
create function public.check_username(p_username text)
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select case
    when lower(btrim(coalesce(p_username, ''))) !~ '^[a-z0-9_.]{3,20}$' then 'invalid'
    when exists (
      select 1 from public.profiles
       where username = lower(btrim(p_username))
         and id <> (select auth.uid())
    ) then 'taken'
    else 'ok'
  end;
$$;

revoke execute on function public.check_username(text) from public, anon;
grant  execute on function public.check_username(text) to authenticated;