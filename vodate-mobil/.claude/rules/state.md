---
paths:
  - "src/store/**"
  - "src/features/*/store/**"
---

# Redux

- Slice'lar `createSlice` ile yazılır; elle action type veya switch-case reducer yazılmaz.
- Slice'lar ilgili feature'ın `store/` klasöründe durur ve feature'ın `index.ts`'inden export edilir. `src/store/rootReducer.ts` onları sadece oradan alır.
- Bileşenlerde `useDispatch` / `useSelector` değil, `@src/store/hooks` içindeki `useAppDispatch` / `useAppSelector` kullanılır.
- Kalıcı olması gereken slice'lar `@src/store/persistence` üzerinden MMKV'ye yazılır. `redux-persist` kullanılmaz.
- Kullanıcıya özel slice'lar çıkışta sıfırlanabilir olmalı (reset action'ı ya da ortak logout action'ına tepki).
- Sunucudan gelen veri slice'a kopyalanmaz; TanStack Query'de kalır.
