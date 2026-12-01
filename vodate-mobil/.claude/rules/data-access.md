---
paths:
  - "src/features/**"
  - "app/**/*.tsx"
---

# Veri erişimi

- Akış her zaman: `route → screen → hook → api → Supabase`.
- Supabase istemcisi (`@src/core/supabase/client`) **sadece** feature'ların `api/` klasörlerinde kullanılır. Ekran, bileşen ve hook'lar Supabase'i doğrudan çağırmaz.
- `api/` dosyaları saf async fonksiyonlardır; React bilmez, hook kullanmaz.
- Query key'leri her feature'ın `hooks/queryKeys.ts` dosyasında factory olarak tanımlanır (ör. `debateKeys.detail(id)`). Hook'larda elle dizi key yazılmaz.
- Tipler `database.types.ts`'ten türetilir (`Tables<'debates'>` vb.); aynı şekli elle yeniden tanımlama.
- Çıkış yapıldığında `queryClient.clear()` çağrılır ve kullanıcıya özel Redux state'i sıfırlanır.
