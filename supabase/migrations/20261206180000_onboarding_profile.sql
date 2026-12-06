-- =====================================================================
-- Onboarding: ad, kullanıcı adı, cinsiyet, doğum tarihi, avatar,
-- telefon, il/ilçe.
--
-- Herkese açık alanlar  -> public.profiles        (herkes okuyabilir)
-- Gizli alanlar         -> public.profile_private (sadece sahibi + admin)
-- Onboarding bitişi     -> profiles.onboarding_completed_at
--                          (sadece complete_onboarding() RPC'si yazar)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Cinsiyet tipi
-- ---------------------------------------------------------------------
create type public.gender as enum ('female', 'male', 'other');

-- ---------------------------------------------------------------------
-- 2) İl / ilçe referans tabloları
-- ---------------------------------------------------------------------
create table public.provinces (
  id   smallint primary key check (id between 1 and 81),  -- plaka kodu
  name text not null unique
);

create table public.districts (
  id          serial primary key,
  province_id smallint not null references public.provinces (id) on delete restrict,
  name        text not null,
  unique (province_id, name),
  unique (id, province_id)          -- profile_private'taki bileşik FK için
);

alter table public.provinces enable row level security;
alter table public.districts enable row level security;

create policy "provinces are public" on public.provinces
  for select to anon, authenticated using (true);
create policy "districts are public" on public.districts
  for select to anon, authenticated using (true);

revoke insert, update, delete, truncate on public.provinces, public.districts from anon, authenticated;

-- ---------------------------------------------------------------------
-- 3) profiles: display_name, username (benzersiz), gender, onboarding
-- ---------------------------------------------------------------------
alter table public.profiles
  add column display_name text
    constraint profiles_display_name_check
    check (display_name is null
           or (display_name = btrim(display_name) and char_length(display_name) between 2 and 50)),
  add column gender public.gender,
  add column onboarding_completed_at timestamptz;

-- Şu an username içinde OAuth'tan gelen tam ad duruyor: display_name'e taşı.
update public.profiles
   set display_name = nullif(left(btrim(username), 50), '')
 where username is not null;

update public.profiles
   set display_name = null
 where display_name is not null and char_length(display_name) < 2;

update public.profiles set username = null;

alter table public.profiles drop constraint profiles_username_check;
alter table public.profiles
  add constraint profiles_username_format
  check (username is null or username ~ '^[a-z0-9_.]{3,20}$');

create unique index profiles_username_key on public.profiles (username);

-- Kullanıcı kendi satırında sadece bu sütunları güncelleyebilir.
-- onboarding_completed_at / id / created_at istemciden değiştirilemez.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (display_name, username, gender, avatar_url) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- 4) profile_private: telefon, doğum tarihi, il/ilçe
-- ---------------------------------------------------------------------
create table public.profile_private (
  id          uuid primary key references public.profiles (id) on delete cascade,
  birth_date  date
    constraint profile_private_birth_date_min check (birth_date is null or birth_date >= date '1900-01-01'),
  phone       text
    constraint profile_private_phone_e164 check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$'),
  province_id smallint references public.provinces (id),
  district_id integer,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- ilçe seçildiyse il de seçilmiş olmalı ve ilçe o ile ait olmalı
  constraint profile_private_district_needs_province
    check (district_id is null or province_id is not null),
  constraint profile_private_district_in_province
    foreign key (district_id, province_id) references public.districts (id, province_id)
);

create index profile_private_province_idx on public.profile_private (province_id);

create trigger profile_private_set_updated_at
  before update on public.profile_private
  for each row execute function public.set_updated_at();

-- 18 yaş kontrolü (current_date CHECK içinde kullanılamadığı için trigger)
create or replace function public.profile_private_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.birth_date is not null and new.birth_date > (current_date - interval '18 years')::date then
    raise exception 'underage' using errcode = '22023', hint = 'Kullanıcı 18 yaşından küçük olamaz.';
  end if;
  return new;
end;
$$;

create trigger profile_private_guard
  before insert or update of birth_date on public.profile_private
  for each row execute function public.profile_private_guard();

alter table public.profile_private enable row level security;

create policy "users read own private profile" on public.profile_private
  for select to authenticated
  using ((select auth.uid()) = id or (select public.is_admin()));

create policy "users update own private profile" on public.profile_private
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.profile_private from anon;
revoke insert, update, delete, truncate on public.profile_private from authenticated;
grant select on public.profile_private to authenticated;
grant update (birth_date, phone, province_id, district_id) on public.profile_private to authenticated;

-- Mevcut kullanıcılar için boş satır
insert into public.profile_private (id)
select id from public.profiles
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 5) Yeni kullanıcı trigger'ı: display_name + profile_private satırı
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_name text := left(nullif(btrim(coalesce(
                   meta ->> 'full_name',
                   meta ->> 'name',
                   meta ->> 'preferred_username',
                   meta ->> 'user_name'
                 )), ''), 50);
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    case when char_length(btrim(v_name)) >= 2 then btrim(v_name) end,
    nullif(coalesce(meta ->> 'avatar_url', meta ->> 'picture'), '')
  )
  on conflict (id) do nothing;

  insert into public.profile_private (id)
  values (new.id)
  on conflict (id) do nothing;

  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 6) Onboarding'i tek seferde, atomik tamamlayan RPC
-- ---------------------------------------------------------------------
create or replace function public.complete_onboarding(
  p_display_name text,
  p_username     text,
  p_gender       public.gender,
  p_birth_date   date,
  p_phone        text,
  p_province_id  smallint,
  p_district_id  integer,
  p_avatar_url   text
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

  if p_display_name is null or btrim(p_display_name) = '' then
    raise exception 'display_name_required' using errcode = '22023';
  end if;
  if p_username is null or btrim(p_username) = '' then
    raise exception 'username_required' using errcode = '22023';
  end if;
  if p_gender is null then
    raise exception 'gender_required' using errcode = '22023';
  end if;
  if p_birth_date is null then
    raise exception 'birth_date_required' using errcode = '22023';
  end if;
  if p_phone is null or btrim(p_phone) = '' then
    raise exception 'phone_required' using errcode = '22023';
  end if;
  if p_province_id is null or p_district_id is null then
    raise exception 'location_required' using errcode = '22023';
  end if;
  if p_avatar_url is null or p_avatar_url !~ '^https://' then
    raise exception 'avatar_required' using errcode = '22023';
  end if;

  -- Format / yaş / il-ilçe uyumu tablo kısıtları ve trigger'lar tarafından doğrulanır.
  update public.profile_private
     set birth_date  = p_birth_date,
         phone       = btrim(p_phone),
         province_id = p_province_id,
         district_id = p_district_id
   where id = v_uid;

  update public.profiles
     set display_name            = btrim(p_display_name),
         username                = lower(btrim(p_username)),
         gender                  = p_gender,
         avatar_url              = p_avatar_url,
         onboarding_completed_at = coalesce(onboarding_completed_at, now())
   where id = v_uid
  returning * into v_result;

  if v_result.id is null then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;

  return v_result;
end;
$$;

revoke execute on function public.complete_onboarding(text, text, public.gender, date, text, smallint, integer, text) from public, anon;
grant  execute on function public.complete_onboarding(text, text, public.gender, date, text, smallint, integer, text) to authenticated;

-- ---------------------------------------------------------------------
-- 7) Avatar bucket'ı: avatars/{user_id}/...
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "users read own avatar objects" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users upload own avatar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users update own avatar" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users delete own avatar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);