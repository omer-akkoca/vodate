// Medya indirme/yükleme için saf yardımcılar. Ağ veya veritabanı işi yok; ayrı test edilebilir.

export const MAX_BYTES = 50 * 1024 * 1024 // Bucket'taki dosya başına sınır (50 MB)

type Variant = { content_type: string; url: string; bit_rate?: number }
type RawMedia = { media_key: string; type: string; variants?: Variant[] }
type RawTweet = { includes?: { media?: RawMedia[] } }

/**
 * Bir video/GIF için denenecek mp4 adreslerini kaliteye göre (yüksekten düşüğe) sıralar.
 * original_url'in ait olduğu medyayı raw_json içinde bulur; bulamazsa sadece original_url döner.
 */
export function videoCandidates(raw: RawTweet, originalUrl: string): string[] {
  const media = raw.includes?.media?.find((m) => m.variants?.some((v) => v.url === originalUrl))
  const mp4s = (media?.variants ?? [])
    .filter((v) => v.content_type === 'video/mp4')
    .sort((a, b) => (b.bit_rate ?? 0) - (a.bit_rate ?? 0))
    .map((v) => v.url)
  return mp4s.length > 0 ? mp4s : [originalUrl]
}

/** Fotoğrafın orijinal çözünürlükteki adresi. */
export function photoOriginalUrl(url: string): string {
  return url.includes('?') ? url : `${url}?name=orig`
}

/** Adresin uzantısından dosya uzantısı ve içerik tipi çıkarır. */
export function fileTypeFromUrl(url: string, fallback: 'jpg' | 'mp4'): { ext: string; contentType: string } {
  const path = new URL(url).pathname.toLowerCase()
  const ext = path.match(/\.(jpg|jpeg|png|webp|gif|mp4)$/)?.[1] ?? fallback
  const types: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
    mp4: 'video/mp4',
  }
  return { ext: ext === 'jpeg' ? 'jpg' : ext, contentType: types[ext] }
}

/** Storage içindeki dosya yolu: tweets/{X tweet id}/{sıra}.{uzantı} */
export function storagePath(xTweetId: string, position: number, ext: string, thumb = false): string {
  return `tweets/${xTweetId}/${position}${thumb ? '_thumb' : ''}.${ext}`
}
