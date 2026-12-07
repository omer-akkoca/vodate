-- onboarding_optional_avatar, onboarding_location_optional'daki opsiyonel konumu
-- yanlışlıkla geri almıştı. Bu migration ikisini birleştirir:
-- zorunlu: cinsiyet, doğum tarihi, görünen ad, kullanıcı adı
-- opsiyonel: il/ilçe (adım 4, "Sonra"), profil fotoğrafı (adım 3)
create or replace function public.complete_onboarding(
  p_gender       public.gender,
  p_birth_date   date,
  p_display_name text,
  p_username     text,
  p_province_id  smallint default null,
  p_district_id  integer  default null,
  p_avatar_url   text     default null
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
  -- Konum opsiyonel; ilçe ancak il ile birlikte verilebilir.
  if p_district_id is not null and p_province_id is null then
    raise exception 'province_required' using errcode = '22023';
  end if;
  -- Fotoğraf opsiyonel; verilirse https olmalı. Verilmezse mevcut avatar_url korunur.
  if p_avatar_url is not null and p_avatar_url !~ '^https://' then
    raise exception 'avatar_url_invalid' using errcode = '22023';
  end if;

  -- Format / 18 yaş / il-ilçe uyumu tablo kısıtları ve trigger'lar tarafından doğrulanır.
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
