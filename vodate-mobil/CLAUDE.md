# Vodate

X'te (Twitter) gündeme gelen tartışmalarda kullanıcının haklı bulduğu tarafı seçtiği mobil uygulama.
Seçimlerden kategori bazında uyum yüzdesi hesaplanır; kullanıcılar en çok uyuştukları kişilerle eşleşir.

## Stack kararları

Kütüphanelerin tamamı `package.json`'da. Burada sadece koddan çıkarılamayan kararlar var:

- React Native + Expo (New Architecture), TypeScript strict, Expo Router. Rota koruması `Stack.Protected` ile.
- Development Build kullanılır; Expo Go kullanılmaz.
- Sunucu verisi TanStack Query + supabase-js ile. RTK Query kullanılmaz.
- Uygulama geneli istemci state'i Redux Toolkit ile. Kalıcılık `@src/store/persistence` üzerinden MMKV'ye; `redux-persist` kullanılmaz.
- Stil NativeWind + tailwind-variants; className birleştirme `cn` ile. Tüm metinler `@src/shared/ui`'deki `Text` ile yazılır (`variant` + `tone`); react-native `Text` import'u lint'te yasaktır. Form input'ları `@src/shared/ui`'deki `TextField` ile yazılır (`control` + `name` alır, `Controller` içindedir). Listeler FlashList, görseller expo-image.
- Auth: e-posta/şifre; Apple ve Google native idToken → Supabase; X için Supabase Twitter OAuth (PKCE, `vodatemobil://auth/callback`).
- Tema: renkler `@src/core/theme/tokens.ts`'te; `ThemeProvider` bunları CSS değişkeni olarak verir, className'de `bg-background`, `text-foreground` vb. kullanılır. Varsayılan olarak sistem light/dark'ını takip eder; Ayarlar'daki tema seçimi (Sistem/Açık/Koyu) `profile` feature'ının `theme` slice'ına yazar (MMKV'de kalıcı, çıkışta sıfırlanmaz) ve `useApplyThemePreference` bunu NativeWind `colorScheme.set` ile uygular.
- Varsayılan dil TR. Ayarlar'daki dil seçimi (Sistem/Türkçe/English) `profile` feature'ının `language` slice'ına yazar (tema gibi kalıcı, çıkışta sıfırlanmaz); `useApplyLanguagePreference` i18next'e uygular.
- Hesap silme soft delete'tir: `delete_my_account` RPC'si `profiles.deleted_at` yazar ve auth kullanıcısını banlar; veri silinmez, hesap destek talebiyle elle geri açılır. Başka kullanıcıları listeleyen her security definer fonksiyon `deleted_at is null` filtrelemelidir.

## Mimari

Katmanlar: `app → store → features → shared / core`. Import ok yönünde yapılır, tersine yapılmaz.

- `app/`: sadece rotalar. Route dosyası feature ekranını render eder, mantık içermez.
- `src/store/`: Redux kurulumu. Feature reducer'larını sadece feature'ın `index.ts`'inden alır.
- `src/core/`: altyapı (config, i18n, monitoring, providers, query, storage, supabase, theme). İş mantığı içermez; feature ve store import etmez.
- `src/shared/`: domain bilmeyen ortak parçalar. Bir şey ancak en az iki feature kullanınca buraya taşınır. Feature ve store import etmez.
- `src/features/<ad>/`: domain kodu. Dışarıya sadece `index.ts` ile açılır; başka bir feature'ın iç dosyası import edilmez.
  - `auth` hiçbir feature'a bağımlı değildir; `profile` ve `onboarding` auth'a, `onboarding` ayrıca `profile`'a (`profile` onboarding'e bağımlı olamaz) ve tweet kartı ile oy verme için `explore`'a bağımlı olabilir (`explore` onboarding'e bağımlı olamaz). `home` auth'a ve `profile`'a bağımlı olabilir (`profile` home'a bağımlı olamaz). `messages` sadece auth'a bağımlıdır; diğer feature'lar sohbeti import ederek değil `/messages/[userId]` rotasına giderek açar. `notifications` sadece auth'a bağımlıdır; `home` (zil rozeti) ve `profile` (bildirim ayarları, çıkışta token silme) ona bağımlı olabilir.
    Dosya düzeyindeki yapı: `docs/architecture.md`.
    Bu sınırları eslint-plugin-boundaries denetler; lint'teki bir boundaries hatası mimari ihlal demektir, kuralı gevşeterek değil kodu taşıyarak çöz.

## State nerede

- Sunucu verisi → TanStack Query. **Asla Redux'a konmaz.**
- Form → react-hook-form + zod.
- Tek bileşene ait arayüz state'i → `useState`.
- Uygulama geneli istemci state'i (tema, dil, akış filtresi, onboarding bayrakları) → ilgili feature'ın `store/` klasöründeki slice.
- Oturum → Redux `auth` slice'ı (`features/auth/store/auth.slice.ts`). "Sunucu verisi Redux'a girmez" kuralının bilinçli tek istisnasıdır. Kalıcılığı ve token yenilemeyi Supabase Auth yapar (MMKV); slice'a sadece `AuthProvider` `onAuthStateChange` ile yazar. Okumak için `useSession` ya da auth selector'ları kullanılır.

## Import

- Her zaman `@src/` alias'ı: `@src/core/...`, `@src/shared/...`, `@src/features/...`, `@src/store/...`. Görseller/fontlar için `@assets/...`. Alias'lar `tsconfig.json` `paths` ile tanımlıdır; ikisi birlikte güncellenir.
- Göreli import (`../`) sadece aynı feature içinde.

## Kod stili

- Bileşen/ekran: `PascalCase.tsx`. Hook: `useCamelCase.ts`. API: `<ad>.api.ts`. Slice: `<ad>.slice.ts`. Şema: `<ad>.schema.ts`.
- Named export; default export sadece `app/` route dosyalarında.
- `any` yok. Tip kaçışı gerekiyorsa `unknown` + zod ile daralt.
- Bileşenler küçük tutulur: iş mantığı hook'a, saf hesaplama `lib/`'e.
- Kod, değişken ve dosya adları İngilizce. Kullanıcıya görünen metin koda yazılmaz, i18n'den gelir.

## Genel kurallar

- Hassas veri (token, idToken, e-posta, telefon, OTP) loglanmaz. Log için sadece `@src/core/monitoring` logger'ı kullanılır.
- Sormadan yeni bağımlılık ekleme.
- `src/core/supabase/database.types.ts` elle düzenlenmez; migration sonrası yeniden üretilir.

## Komutlar

<!-- Script adlarını package.json ile eşleştir. Bu yorum context'e girmez. -->

- Tip kontrolü: `npx tsc --noEmit`
- Lint: `npm run lint` (mimari sınırlar dahil: `eslint-plugin-boundaries`, feature bağımlılık listesi `eslint.config.js`'teki `FEATURE_DEPENDENCIES`)
- Format: `npm run format` (Prettier, varsayılan ayarlar; kontrol: `npm run format:check`)
- Test: `npm test -- <yol>`
- Supabase tipleri: `npx supabase gen types typescript --project-id <id> > src/core/supabase/database.types.ts`

## Bir işi bitirmeden önce

1. `npx tsc --noEmit`, `npm run lint` ve `npm run format:check` temiz olmalı.
2. Değiştirdiğin dosyaların testlerini çalıştır; yeni saf fonksiyon eklediysen testini de yaz.
3. Yeni i18n anahtarı eklediysen hem `tr.json` hem `en.json`'da olduğunu kontrol et.
   Hata kalırsa "bitti" deme; neyin kaldığını ve nedenini söyle.
