-- =====================================================================
-- Onboarding 4. adım (il/ilçe) opsiyonel: kullanıcı "Sonra" diyebilir.
-- complete_onboarding'de p_province_id / p_district_id null olabilir
-- (varsayılan null); ilçe ancak il ile birlikte verilebilir.
-- İmza değişmediği için yetkiler (grant/revoke) aynen kalır.
-- =====================================================================

create or replace function public.complete_onboarding(
  p_gender       public.gender,    -- adım 1
  p_birth_date   date,             -- adım 2
  p_avatar_url   text,             -- adım 3
  p_display_name text,             -- adım 3
  p_username     text,             -- adım 3
  p_province_id  smallint default null,  -- adım 4 (opsiyonel)
  p_district_id  integer  default null   -- adım 4 (opsiyonel)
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
  -- Konum opsiyonel; ilçe ancak il ile birlikte verilebilir.
  if p_district_id is not null and p_province_id is null then
    raise exception 'province_required' using errcode = '22023';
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
