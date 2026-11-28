# vodate-admin

vodate için içerik yönetim aracı (local'de çalışır). Şimdilik sadece giriş ekranı var.

## Çalıştırma

```bash
npm install
npm run dev
```

Tarayıcıda http://localhost:5173 adresini aç. Port sabit tutuluyor çünkü Supabase ve Google'daki yönlendirme adresi bu.

## Ayarlar

`.env.local` dosyasında Supabase proje adresi ve publishable key var. Publishable key tarayıcıda kullanılmak için tasarlanmıştır; gizli değildir. Gizli anahtarlar (service role, X API) bu projeye asla konmaz.

## Gerekli Supabase ayarları

- Authentication → URL Configuration: Site URL ve Redirect URLs içinde `http://localhost:5173`
- Authentication → Sign In / Providers: Google ve Email açık
