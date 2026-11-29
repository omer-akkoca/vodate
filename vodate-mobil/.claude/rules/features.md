---
paths:
  - "src/features/**"
---

# Feature yapısı

```
features/<ad>/
├── api/          # Supabase çağrıları; saf async fonksiyonlar
├── hooks/        # TanStack Query hook'ları (+ queryKeys.ts), feature hook'ları
├── store/        # Redux slice'ları (gerekirse)
├── components/
├── providers/    # Feature'a ait context provider'ları (gerekirse, ör. AuthProvider)
├── screens/
├── schemas/      # zod şemaları
├── lib/          # Feature'a özel saf fonksiyonlar (mapper, hesaplama)
├── types.ts
└── index.ts      # Public API
```

- Klasörler ihtiyaç oldukça açılır; boş klasör oluşturma.
- Başka katmanların kullanacağı her şey (ekran, hook, tip, reducer) `index.ts`'ten export edilir. Bir şeyi dışarıda kullanman gerekiyorsa iç dosyayı import etme, `index.ts`'e ekle.
- Bir parça ikinci bir feature'da da gerekiyorsa ve domain bilmiyorsa `src/shared/`'a taşı; domain biliyorsa sahibi olan feature'ın `index.ts`'inden aç.
