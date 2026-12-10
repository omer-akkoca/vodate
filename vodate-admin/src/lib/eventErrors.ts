const messages: Record<string, string> = {
  '23503': 'Seçilen kategori bulunamadı.',
  '42501': 'Bu işlem için admin yetkisi gerekiyor.',
}

export function translateEventError(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String(error.code)
    // events_guard tetikleyicisi Türkçe mesajla check_violation fırlatıyor; onu olduğu gibi göster.
    if (code === '23514' && 'message' in error) {
      const message = String(error.message)
      return /violates check constraint/i.test(message)
        ? 'Girilen değerlerden biri geçersiz.'
        : message
    }
    if (code in messages) return messages[code]
  }
  if (error instanceof Error && /failed to fetch|network/i.test(error.message)) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.'
  }
  return fallback
}
