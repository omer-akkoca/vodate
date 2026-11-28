const messages: Array<[RegExp, string]> = [
  [/invalid login credentials/i, 'E-posta veya şifre hatalı.'],
  [/email not confirmed/i, 'E-posta adresiniz henüz doğrulanmamış.'],
  [/rate limit|too many requests/i, 'Çok fazla deneme yaptınız. Lütfen biraz bekleyin.'],
  [/failed to fetch|network/i, 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.'],
  [/provider is not enabled/i, 'Bu giriş yöntemi şu an kullanılamıyor.'],
]

export function translateError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? '')
  for (const [pattern, translated] of messages) {
    if (pattern.test(message)) return translated
  }
  return 'Bir hata oluştu. Lütfen tekrar deneyin.'
}
