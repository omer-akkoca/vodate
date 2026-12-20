# Mimari: dosya düzeyinde yapı

Katman kuralları ve gerekçeleri `CLAUDE.md`'de. Bu belge her katmanın içinde hangi dosyanın nerede durduğunu anlatır.

## Katmanlar ve import yönü

```
app  →  store  →  features  →  shared / core
```

| Katman      | Import edebilir                                    | Import edemez                               |
| ----------- | -------------------------------------------------- | ------------------------------------------- |
| `app/`      | `store`, `features` (`index.ts`), `shared`, `core` | feature iç dosyaları                        |
| `store/`    | `features` (`index.ts`), `core`                    | feature iç dosyaları, `app`                 |
| `features/` | `shared`, `core`, izinli feature'ın `index.ts`'i   | `store`, `app`, başka feature'ın iç dosyası |
| `shared/`   | `core`                                             | `features`, `store`, `app`                  |
| `core/`     | (sadece dış kütüphaneler)                          | `features`, `store`, `shared`, `app`        |

Feature'lar arası bağımlılık: `auth` hiçbir feature'a bağımlı değildir; `profile` → `auth`, `onboarding` → `auth`, `onboarding` → `profile`, `onboarding` → `explore`, `home` → `auth`, `home` → `profile`, `home` → `notifications`, `profile` → `notifications`, `messages` → `auth` ve `notifications` → `auth` izinlidir.

## Ağaç

```
app/                          # Expo Router rotaları; sadece feature ekranını render eder
├── _layout.tsx               # Kök layout: AppProviders + Stack.Protected ile rota koruması
├── (tabs)/                   # Giriş sonrası native bottom tabs (expo-router NativeTabs)
│   ├── _layout.tsx           # Sekmeler; ikonlar SF Symbols (iOS) / Material (Android), profilde avatar
│   ├── index.tsx             # home → HomeScreen
│   ├── explore.tsx           # explore → ExploreScreen
│   ├── messages.tsx          # messages → MessagesScreen
│   └── profile.tsx           # profile → ProfileScreen
├── messages/[userId].tsx     # Sohbet; karşı kullanıcının id'siyle açılır
├── conversation-details.tsx  # Sohbetteki kişinin bilgileri, uyum oranları, sohbeti temizle/şikayet/engelle
├── blocked-users.tsx         # Engellenen kullanıcılar
├── settings.tsx              # Ayarlar (profilden): bildirim ayarları, tema ve dil seçimi (`/select-sheet`), hesabımı sil (soft delete)
├── notification-settings.tsx # Bildirim tercihleri (mesajlar, önizleme, yeni tartışmalar); profile → NotificationSettingsScreen
├── notifications.tsx         # Bildirim listesi; notifications → NotificationsScreen
├── report-user.tsx           # Şikayet sheet'i
├── onboarding/               # Giriş sonrası profil tamamlama: gender → birth-date → profile → starter-votes → location
└── auth/                     # login, callback

src/
├── core/                     # Altyapı; iş mantığı yok
│   ├── config/env.ts         # Ortam değişkenleri (zod ile doğrulanır)
│   ├── i18n/
│   │   ├── index.ts          # i18next kurulumu, varsayılan dil TR
│   │   └── locales/{tr,en}.json
│   ├── monitoring/
│   │   ├── logger.ts         # Tek log noktası; hassas veri loglanmaz
│   │   └── sentry.ts
│   ├── providers/AppProviders.tsx  # Query, Redux, tema, auth vb. provider'ların sarmalayıcısı
│   ├── query/
│   │   ├── queryClient.ts    # TanStack Query istemcisi
│   │   └── reactNative.ts    # Focus/online yöneticilerinin RN'e bağlanması
│   ├── storage/
│   │   ├── mmkv.ts           # MMKV örneği
│   │   └── keys.ts           # Depolama anahtarları
│   ├── supabase/
│   │   ├── client.ts         # supabase-js istemcisi
│   │   └── database.types.ts # Üretilir; elle düzenlenmez
│   └── theme/
│       ├── tokens.ts         # Light/dark renk paleti (tek kaynak)
│       ├── cssVars.ts        # Palet → NativeWind CSS değişkenleri
│       ├── ThemeProvider.tsx # Aktif paleti ağaca uygular
│       ├── useColorScheme.ts # { scheme, colors }; className alamayan prop'lar için
│       └── global.css        # Tailwind girişi (metro.config.js)
│
├── shared/                   # Domain bilmeyen, en az iki feature'ın kullandığı parçalar
│   ├── constants/            # index.ts + links.ts vb.
│   ├── lib/format.ts         # Tarih/sayı/yüzde formatlama (aktif dile göre)
│   ├── lib/cn.ts             # className birleştirme (clsx + tailwind-merge)
│   ├── lib/pickSquareImage.ts # Galeriden kare kırpılmış görsel seçimi (expo-image-picker)
│   ├── lib/filterByName.ts   # Türkçe harf/aksan duyarsız ada göre filtre (normalizeSearchText)
│   ├── lib/selectSheetStore.ts # SelectSheetField → /select-sheet route'una istek (başlık, liste, onChange)
│   ├── hooks/useSelectSheet.ts # Sheet'in arama + geçici seçim state'i
│   ├── hooks/useSelectSheetOpener.ts # Bir seçim isteğini `/select-sheet` için kaydeder, `open()` döner (SelectSheetField ve Ayarlar'daki tema/dil satırları)
│   ├── screens/SelectSheetScreen.tsx # app/select-sheet.tsx (native formSheet); etiketleri i18n'den alır
│   └── ui/index.ts           # Ortak UI bileşenleri; i18n bilmez, metni prop alır; `Avatar` gösterim ya da `control`+`name` ile düzenlenebilir; `SelectSheetField` alana basınca `/select-sheet` sheet'ini açar, "Kaydet"te `onChange(id)` çağırır (il/ilçe/şehir seçimi); `MenuItem` kart içi ikonlu menü satırı (link ya da toggle; link satırı sağda seçili `value`'yu gösterebilir)
│
├── features/<ad>/            # Domain kodu; dışarıya sadece index.ts
│   └── (yapı aşağıda)
│
└── store/                    # Redux kurulumu
    ├── index.ts              # Public API: store, StoreProvider, tipler
    ├── store.ts              # configureStore
    ├── StoreProvider.tsx     # react-redux Provider
    ├── rootReducer.ts        # Feature reducer'larını feature index.ts'lerinden toplar
    ├── hooks.ts              # useAppDispatch / useAppSelector
    └── persistence.ts        # Seçili slice'ların MMKV'ye yazılması
```

## Feature içi yapı

```
features/<ad>/
├── api/          # <ad>.api.ts — Supabase çağrıları; saf async fonksiyonlar
├── hooks/        # TanStack Query hook'ları + queryKeys.ts, feature hook'ları
├── store/        # <ad>.slice.ts (gerekirse)
├── components/   # PascalCase.tsx
├── providers/    # Feature'a ait context provider'ları (gerekirse)
├── screens/      # app/ rotalarının render ettiği ekranlar
├── schemas/      # <ad>.schema.ts — zod şemaları
├── lib/          # Saf fonksiyonlar; testleri lib/__tests__/ altında
├── types.ts
└── index.ts      # Public API
```

Klasörler ihtiyaç oldukça açılır; boş klasör oluşturulmaz.

### Örnek: `features/auth`

```
features/auth/
├── api/auth.api.ts                 # E-posta/şifre, Apple/Google idToken → Supabase, X OAuth (PKCE)
├── components/
│   ├── EmailPasswordForm.tsx       # useLoginForm
│   ├── SocialSignInButtons.tsx     # useSocialSignIn; Apple sadece iOS'ta
│   └── AppleSignInButton.tsx
├── hooks/
│   ├── queryKeys.ts                # authKeys
│   ├── useSignIn.ts / useSignOut.ts  # useMutation'lar
│   ├── useLoginForm.ts / useSocialSignIn.ts
│   ├── useSession.ts               # Redux'tan session
│   └── useAuthStore.ts             # auth slice'ına tipli useSelector/useDispatch
├── lib/                            # mapAuthError, parseOAuthCallback, toStoredSession, errors
├── providers/AuthProvider.tsx      # onAuthStateChange → auth slice
├── schemas/auth.schema.ts
├── screens/LoginScreen.tsx         # app/auth/login.tsx
├── store/auth.slice.ts             # session + status
├── types.ts
└── index.ts
```

### Örnek: `features/profile`

```
features/profile/
├── api/profile.api.ts              # profiles / profile_private oku-güncelle, il/ilçe listeleri, uploadAvatar
├── components/
│   └── EditProfileForm.tsx         # avatar, ad, salt-okunur kullanıcı adı, telefon, şehir
├── hooks/
│   ├── queryKeys.ts                # profileKeys, placeKeys
│   ├── useProfile.ts / usePrivateProfile.ts  # useQuery; oturumdaki kullanıcının satırları
│   ├── useLocationOptions.ts       # useProvinces / useDistricts (statik veri)
│   ├── useEditProfileForm.ts / useUpdateProfile.ts
│   ├── useProfileDetails.ts        # profil + gösterilecek alanlar
│   ├── useProfileAvatarUrl.ts      # tab ikonu için avatar
│   └── useOnboardingStatus.ts      # kök navigator için onboarding durumu
├── lib/                            # getProfileDetails, needsOnboarding, normalizePhone, buildProfileChanges, filterByName, normalizePlaceName
├── schemas/editProfile.schema.ts
├── screens/ProfileScreen.tsx       # app/(tabs)/profile.tsx
├── screens/EditProfileScreen.tsx   # app/profile/edit.tsx
├── types.ts
└── index.ts
```

Avatar yükleme ve il/ilçe verisi `profile`'dadır; `onboarding` bunları `profile`'ın `index.ts`'inden kullanır.

`features/home` şimdilik sadece `screens/HomeScreen.tsx` içerir (`app/(tabs)/index.tsx`).

`features/messages`: mesaj istekleri, sohbet, engelleme ve şikayet. Tablolar (`conversations`, `messages`, `user_blocks`, `user_reports`) istemciye kapalıdır; her şey RPC ile okunup yazılır, çünkü gönderen isteğinin silindiğini ya da engellendiğini öğrenmemelidir. `get_conversation_with` izleyicinin durumunu (`viewer_state`: `new`, `request_sent`, `request_received`, `accepted`, `blocked`) verir, `ThreadFooter` buna göre yazma alanını ya da istek butonlarını gösterir. İlk mesaj istektir, kabul edilene kadar ikincisi gönderilemez. Mesaj id'sini istemci üretir; aynı id ile tekrar gönderim mesajı çoğaltmaz. Anlık güncelleme: sunucu, kullanıcının private `user:<id>` Realtime kanalına metin içermeyen bir olay yollar, `useMessagesRealtime` (kök layout) `messagesKeys.all`'ı tazeler.

`features/notifications`: push bildirimleri ve uygulama içi bildirim listesi. Tipler: `message_request`, `new_message` (sadece push), `request_accepted`, `new_event`. İsteğin reddi, engellenme ve şikayet asla bildirilmez. Sunucu tarafı: `messages`/`conversations` trigger'ları ve `fanout_new_event` (publish-tweet çağırır; kişi başı günde en fazla 2 tartışma push'u) `notifications` satırı yazar ve `request_push` ile `send-push` Edge Function'ını pg_net üzerinden çağırır; function metni alıcının cihaz diline göre kurar ve Expo Push API'ye yollar. Tercihler `profile_private`'ta (`notify_messages`, `notify_message_preview`, `notify_new_events`), anahtarları `profile`'daki `NotificationSettingsScreen` gösterir. İstemci: `usePushRegistration` (izin verilmişse token'ı `register_push_token` ile kaydeder), `useNotificationRouting` (ön planda açık sohbetin mesajını göstermez, dokunulan bildirimi rotaya çevirir), `usePushPermissionPrompt` (izni Mesajlar'a ilk girişte, cihaz başına bir kez açıklamayla ister; `pushPrompt` slice'ı, çıkışta sıfırlanmaz) kök layout'ta çalışır. Çıkıştan önce `usePushSignOut` cihazın token'ını siler; hesap silmede `delete_my_account` siler.

`features/onboarding` şimdilik iskelet: 5 adımın ekranı (`GenderScreen`, `BirthDateScreen`, `ProfileInfoScreen`, `StarterVotesScreen`, `LocationScreen`) ve ortak `components/OnboardingStep.tsx`. Adımların cevapları `store/onboarding.slice.ts`'te toplanır: her ekran "İleri"de (`OnboardingStep` `onNext`) kendi action'ını dispatch eder (`genderSaved`, `birthDateSaved`, `profileInfoSaved`, `locationSaved`); son adım hepsini tek istekte gönderir. Slice MMKV'ye yazılır (`@src/store/persistence`, `parseOnboardingState` ile doğrulanır): uygulama kapanıp açılınca akış yine ilk adımdan başlar ama doldurulan alanlar gelir. `auth/signedOut`, oturum bitişi ve `complete_onboarding` sonrası `reset` ile sıfırlanır; kalıcı kopya da böylece temizlenir. Taslaktaki avatar önbellekteki yerel dosyadır; OS silmişse `Avatar` alanı boşaltır ve kullanıcı yeniden seçer. 3. adımda (`ProfileInfoScreen`) "İleri" önce form doğrulamasını (`schemas/profileInfo.schema.ts`), sonra `api/onboarding.api.ts` `checkUsername` → `check_username` RPC'sini çalıştırır; `ok` dönerse adım kaydedilir ve başlangıç oylarına geçilir, `invalid`/`taken` kullanıcı adı alanında hata olarak gösterilir. Avatar `expo-image-picker` ile seçilir, yerel URI olarak tutulur ve son adımda yüklenir. 4. adım (`StarterVotesScreen`, zorunlu): `starter_events`'teki olaylar sırayla, scrollsuz tek kart olarak gösterilir (kart `explore`'un `TweetCard`'ı, `fill` modunda); alttaki taraf butonları `explore`'un `castVote`'u ile `cast_vote`'u çağırır (sunucu onboarding bitmeden sadece starter event'lere izin verir) ve kart kayarak sonrakine geçer. `hooks/useStarterVotes.ts` sadece kullanıcının oy vermediği starter event'leri çeker, böylece uygulama yarıda kapanırsa kaldığı yerden devam eder; sağ üstte `n/toplam` gösterilir. Son oydan sonra konuma geçilir. Oylar Redux'a değil doğrudan sunucuya yazılır. 5. adım (`LocationScreen`, opsiyonel): "Konum erişimine izin ver" `expo-location` ile konumu alır, cihazda adrese çevirir ve `lib/matchLocation.ts` ile `provinces`/`districts` satırlarına eşler (koordinat sunucuya gitmez); il/ilçe alanları (iOS SwiftUI `Picker`, Android Material `ExposedDropdownMenu`) düzenlenebilir. "Bitir" ya da "Sonra" `useCompleteOnboarding`'i çalıştırır: avatar `avatars/{userId}/` altına yüklenir, `complete_onboarding` tek istekte çağrılır (konum "Sonra"da boş), profil sorgusu yenilenir ve kök navigator `(tabs)`'a geçer. Adımlar `app/onboarding/` altında; `complete_onboarding` RPC'si henüz bağlı değil.

Oturum akışı: Supabase session'ı MMKV'de tutar ve yeniler → `AuthProvider` `onAuthStateChange` ile `auth` slice'ına yazar → `app/_layout.tsx` `useSession()` ve `useOnboardingStatus()` ile `Stack.Protected` guard'larını belirler: oturum yoksa login, `profiles.onboarding_completed_at` boşsa `onboarding`, değilse `(tabs)`. Profil yüklenene kadar login ekranı kalır; splash'i ilk açılışta oturum ve profil belli olunca kök navigator kapatır. Profil okunamazsa uygulama kilitlenmez, `(tabs)` açılır. Giriş mutation'ları Redux'a doğrudan yazmaz.

Provider sırası (`app/_layout.tsx`): `StoreProvider` (`@src/store`) → `AppProviders` (core: SafeArea, Query, Theme) → `AuthProvider` → navigator. Core store'u import edemediği için Redux, `AppProviders`'ın dışında sarılır.

## i18n

- `src/core/i18n/locales/{tr,en}.json` tek namespace'tir; her feature'ın kendi üst düzey object'i vardır (`auth`, `profile`, ...). Birden fazla feature'ın kullandığı metinler `common` altındadır.
- Anahtar yapısı: `<feature>.<ekran|bileşen>.<anahtar>` (ör. `auth.signIn.apple`).
- Yeni feature eklenince object iki dosyaya birden açılır.
- Anahtarlar `tr.json`'dan tiplenir (`i18next.d.ts`); olmayan bir anahtar `tsc` hatası verir.
- Bileşenlerde `useTranslation` doğrudan `react-i18next`'ten kullanılır. Dil değişimi `@src/core/i18n`'deki `changeLanguage` ile yapılır.

## Veri akışı

```
Ekran / bileşen
   └─ hook (hooks/)            ← TanStack Query: useQuery / useMutation
        └─ api fonksiyonu (api/)
             └─ @src/core/supabase/client
```

- Supabase istemcisini sadece `api/` klasörleri çağırır.
- Sunucu verisi Query cache'inde kalır, Redux'a girmez.
- Uygulama geneli istemci state'i feature `store/` slice'larında; `src/store/rootReducer.ts` bunları feature `index.ts`'inden alır.

## Yeni bir feature eklerken

1. `src/features/<ad>/index.ts` oluştur; dışarıya açılacak her şeyi buradan export et.
2. Slice varsa `store/<ad>.slice.ts` yaz, `index.ts`'ten export et, `src/store/rootReducer.ts`'e ekle.
3. Ekranı `screens/` altında yaz; `app/` altındaki rota dosyası sadece onu render etsin.
4. Başka bir feature'a bağımlılık gerekiyorsa önce bu belgedeki bağımlılık kuralına uyup uymadığını kontrol et.
