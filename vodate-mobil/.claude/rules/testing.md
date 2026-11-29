---
paths:
  - "**/__tests__/**"
  - "src/shared/lib/**"
  - "src/features/*/lib/**"
---

# Test

- `src/shared/lib/format.ts` ve feature `lib/` klasörlerindeki saf fonksiyonlar Jest ile test edilir. Bu klasörlere yeni fonksiyon eklersen testini de yaz.
- Kritik bileşen akışları React Native Testing Library ile test edilir.
- Testler, test ettikleri dosyanın klasöründeki `__tests__/` altında durur (ör. `src/shared/lib/__tests__/format.test.ts`).
- Supabase testlerde gerçek ağa gitmez; `api/` fonksiyonları mock'lanır.
- Testi geçirmek için testi değiştirme; önce kodun mu testin mi yanlış olduğunu söyle.
