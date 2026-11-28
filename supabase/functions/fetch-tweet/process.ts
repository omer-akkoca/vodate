// X API cevabını bizim tablolarımıza uygun hale getiren saf fonksiyonlar.
// Ağ veya veritabanı işi yok; bu yüzden ayrı test edilebilir.

export type XUrlEntity = {
  start: number
  end: number
  url: string
  expanded_url?: string
  display_url?: string
  media_key?: string
}

export type XMedia = {
  media_key: string
  type: 'photo' | 'video' | 'animated_gif'
  url?: string
  preview_image_url?: string
  width?: number
  height?: number
  variants?: { content_type: string; url: string; bit_rate?: number }[]
}

export type XUser = {
  id: string
  username: string
  name?: string
  profile_image_url?: string
}

export type XTweetResponse = {
  data?: {
    id: string
    text: string
    author_id: string
    created_at: string
    note_tweet?: { text: string; entities?: { urls?: XUrlEntity[] } }
    entities?: { urls?: XUrlEntity[] }
    attachments?: { media_keys?: string[] }
  }
  includes?: { media?: XMedia[]; users?: XUser[] }
  errors?: { title?: string; detail?: string; type?: string }[]
}

export type ProcessedMedia = {
  position: number
  type: 'photo' | 'video' | 'gif'
  original_url: string
  original_thumbnail_url: string | null
  width: number | null
  height: number | null
}

export type ProcessedTweet = {
  tweet_id: string
  url: string
  type: 'text' | 'photo' | 'video' | 'mixed'
  text: string
  author_id: string
  author_username: string
  author_name: string | null
  author_avatar: string | null
  tweeted_at: string
  media: ProcessedMedia[]
}

/** Linkten tweet ID'sini çıkarır. Bulamazsa null döner. */
export function extractTweetId(input: string): string | null {
  const match = input.match(/\/status(?:es)?\/(\d+)/)
  return match ? match[1] : null
}

/** &amp; gibi HTML karakter kodlarını normal karakterlere çevirir. */
export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

function isMediaLink(entity: XUrlEntity): boolean {
  if (entity.media_key) return true
  const display = entity.display_url ?? ''
  const expanded = entity.expanded_url ?? ''
  return (
    display.startsWith('pic.x.com') ||
    display.startsWith('pic.twitter.com') ||
    /\/(photo|video)\/\d+$/.test(expanded)
  )
}

/**
 * Tweet metnini temizler:
 * - Medya linklerini (t.co → pic.x.com) siler
 * - Diğer t.co linklerini gerçek adresleriyle değiştirir
 * - HTML karakter kodlarını çözer
 */
export function cleanText(text: string, urls: XUrlEntity[] = []): string {
  let result = text
  for (const entity of urls) {
    const replacement = isMediaLink(entity) ? '' : (entity.expanded_url ?? entity.url)
    result = result.split(entity.url).join(replacement)
  }
  return decodeHtmlEntities(result).replace(/[ \t]+\n/g, '\n').trim()
}

/** Videonun mp4 varyantları arasından en yüksek kaliteliyi seçer. */
export function bestMp4(variants: XMedia['variants'] = []): string | null {
  const mp4s = variants.filter((v) => v.content_type === 'video/mp4')
  if (mp4s.length === 0) return null
  mp4s.sort((a, b) => (b.bit_rate ?? 0) - (a.bit_rate ?? 0))
  return mp4s[0].url
}

export function processTweet(response: XTweetResponse): ProcessedTweet {
  const data = response.data
  if (!data) throw new Error('X cevabında tweet verisi yok')

  const author = response.includes?.users?.find((u) => u.id === data.author_id)
  if (!author) throw new Error('X cevabında yazar bilgisi yok')

  // Uzun tweet'lerde tam metin note_tweet içinde gelir.
  const rawText = data.note_tweet?.text ?? data.text
  const urls = data.note_tweet?.entities?.urls ?? data.entities?.urls ?? []
  const text = cleanText(rawText, urls)

  // Medyayı tweet'teki sırasıyla eşleştir.
  const allMedia = response.includes?.media ?? []
  const keys = data.attachments?.media_keys ?? []
  const media: ProcessedMedia[] = []
  for (const key of keys) {
    const m = allMedia.find((x) => x.media_key === key)
    if (!m) continue
    if (m.type === 'photo') {
      if (!m.url) continue
      media.push({
        position: media.length,
        type: 'photo',
        original_url: m.url,
        original_thumbnail_url: null,
        width: m.width ?? null,
        height: m.height ?? null,
      })
    } else {
      const mp4 = bestMp4(m.variants)
      if (!mp4) continue
      media.push({
        position: media.length,
        type: m.type === 'animated_gif' ? 'gif' : 'video',
        original_url: mp4,
        original_thumbnail_url: m.preview_image_url ?? null,
        width: m.width ?? null,
        height: m.height ?? null,
      })
    }
  }

  const hasPhoto = media.some((m) => m.type === 'photo')
  const hasVideo = media.some((m) => m.type !== 'photo')
  const type = hasPhoto && hasVideo ? 'mixed' : hasPhoto ? 'photo' : hasVideo ? 'video' : 'text'

  return {
    tweet_id: data.id,
    url: `https://x.com/${author.username}/status/${data.id}`,
    type,
    text,
    author_id: author.id,
    author_username: author.username,
    author_name: author.name ?? null,
    // _normal 48px'lik küçük avatar; daha büyüğünü al.
    author_avatar: author.profile_image_url?.replace('_normal.', '_400x400.') ?? null,
    tweeted_at: data.created_at,
    media,
  }
}
