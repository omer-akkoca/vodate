import { FetchTweetError, PublishTweetError } from '../services/content'
import type { FetchTweetErrorCode, PublishTweetErrorCode } from '../types/content'

const authMessages = {
  unauthorized: 'Oturumunuz bulunamadı. Lütfen tekrar giriş yapın.',
  forbidden: 'Bu işlem için admin yetkisi gerekiyor.',
} as const

const fetchMessages: Record<FetchTweetErrorCode, string> = {
  ...authMessages,
  invalid_url: 'Linkte tweet ID’si bulunamadı.',
  tweet_not_found: 'Tweet bulunamadı. Silinmiş, gizli ya da hesap askıya alınmış olabilir.',
  rate_limited: 'X’in istek sınırına takıldı, biraz sonra tekrar deneyin.',
  x_api_error: 'X tarafında beklenmeyen bir hata oluştu.',
}

const publishMessages: Record<PublishTweetErrorCode, string> = {
  ...authMessages,
  not_enough_sides: 'Yayınlamak için en az 2 taraf gerekiyor.',
  media_failed:
    'Bir medya indirilemedi ya da yüklenemedi. Olay taslak olarak kaldı; tekrar Yayınla’ya basınca kaldığı yerden devam eder.',
  event_not_found: 'Olay bulunamadı.',
  publish_rejected: 'Veritabanı yayına almayı reddetti.',
}

function translateCodedError(
  error: unknown,
  ErrorClass: typeof FetchTweetError | typeof PublishTweetError,
  messages: Record<string, string>,
): string {
  if (error instanceof ErrorClass) {
    if (error.code && error.code in messages) return messages[error.code]
    if (error.message) return error.message
  }
  if (error instanceof Error && /failed to fetch|network/i.test(error.message)) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.'
  }
  return 'Bir hata oluştu. Lütfen tekrar deneyin.'
}

export function translateFetchTweetError(error: unknown): string {
  return translateCodedError(error, FetchTweetError, fetchMessages)
}

export function translatePublishTweetError(error: unknown): string {
  return translateCodedError(error, PublishTweetError, publishMessages)
}

const saveDraftMessages: Record<string, string> = {
  '23514': 'Taslağı kaydetmek için en az 2 taraf gerekli.',
}

export function translateSaveDraftError(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String(error.code)
    if (code in saveDraftMessages) return saveDraftMessages[code]
  }
  if (error instanceof Error && /failed to fetch|network/i.test(error.message)) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.'
  }
  return 'Taslak kaydedilemedi. Lütfen tekrar deneyin.'
}
