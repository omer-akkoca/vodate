-- =====================================================================
-- Onboarding: profil fotoğrafı opsiyonel.
-- p_avatar_url gönderilmezse (null) mevcut avatar_url korunur
-- (ör. Google'dan gelen fotoğraf, yoksa null kalır).
-- Varsayılan değerli parametre sonda olmak zorunda olduğu için
-- p_avatar_url en sona alındı; supabase-js isimli parametre kullandığından
-- istemci tarafında sıra önemli değil.
-- =====================================================================

drop function if exists public.complete_onboarding(public.gender, date, text, text, text, smallint, integer);

create function public.complete_onboarding(
  p_gender       public.gender,            -- adım 1
  p_birth_date   date,                     -- adım 2
  p_display_name text,                     -- adım 3
  p_username     text,                     -- adım 3
  p_province_id  smallint,                 -- adım 4
  p_district_id  integer,                  -- adım 4
  p_avatar_url   text default null         -- adım 3 (opsiyonel)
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
  if p_display_name is null or btrim(p_display_name) = '' then
    raise exception 'display_name_required' using errcode = '22023';
  end if;
  if p_username is null or btrim(p_username) = '' then
    raise exception 'username_required' using errcode = '22023';
  end if;
  if p_province_id is null or p_district_id is null then
    raise exception 'location_required' using errcode = '22023';
  end if;
  if p_avatar_url is not null and p_avatar_url !~ '^https://' then
    raise exception 'avatar_url_invalid' using errcode = '22023';
  end if;

  update public.profile_private
     set birth_date  = p_birth_date,
         province_id = p_province_id,
         district_id = p_district_id
   where id = v_uid;

  update public.profiles
     set gender                  = p_gender,
         avatar_url              = coalesce(p_avatar_url, avatar_url),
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

revoke execute on function public.complete_onboarding(public.gender, date, text, text, smallint, integer, text) from public, anon;
grant  execute on function public.complete_onboarding(public.gender, date, text, text, smallint, integer, text) to authenticated;
