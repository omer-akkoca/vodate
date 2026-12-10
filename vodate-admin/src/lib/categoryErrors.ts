const messages: Record<string, string> = {
  '23505': 'Bu slug zaten başka bir kategoride kullanılıyor.',
  '23514': 'Girilen değerlerden biri geçersiz.',
  '42501': 'Bu işlem için admin yetkisi gerekiyor.',
}

export function translateCategoryError(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String(error.code)
    if (code in messages) return messages[code]
  }
  if (error instanceof Error && /failed to fetch|network/i.test(error.message)) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.'
  }
  return fallback
}
