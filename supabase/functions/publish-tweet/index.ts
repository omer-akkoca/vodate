// publish-tweet: Taslak bir olayın medyasını Storage'a yükler ve olayı yayına alır.
// Sadece admin kullanıcılar çağırabilir. Tekrar çağrılabilir: yüklenmiş medyayı atlar.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { fileTypeFromUrl, MAX_BYTES, photoOriginalUrl, storagePath, videoCandidates } from './media.ts'

const BUCKET = 'tweet-media'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function fail(status: number, error: string, message: string) {
  return json({ error, message }, status)
}

// Service role: RLS'in üstünde çalışır. Bu yüzden admin kontrolü her şeyden önce yapılır.
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

/** Adresi indirir. Boyut sınırı aşılırsa null döner (indirmeyi yarıda bırakır). */
async function download(url: string): Promise<Uint8Array | null> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`İndirilemedi (${res.status}): ${url}`)
  const declared = Number(res.headers.get('content-length') ?? 0)
  if (declared > MAX_BYTES) {
    await res.body?.cancel()
    return null
  }
  const bytes = new Uint8Array(await res.arrayBuffer())
  return bytes.byteLength > MAX_BYTES ? null : bytes
}

async function upload(path: string, bytes: Uint8Array, contentType: string) {
  const { error } = await admin.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: true })
  if (error) throw new Error(`Storage'a yüklenemedi (${path}): ${error.message}`)
}

type MediaRow = {
  id: string
  position: number
  type: 'photo' | 'video' | 'gif'
  original_url: string
  original_thumbnail_url: string | null
  storage_path: string | null
  thumbnail_storage_path: string | null
}

/** Tek bir medyayı indirip yükler; Storage yollarını döner. */
async function transferMedia(m: MediaRow, xTweetId: string, raw: unknown) {
  let mainPath: string

  if (m.type === 'photo') {
    const url = photoOriginalUrl(m.original_url)
    const bytes = await download(url)
    if (!bytes) throw new Error(`Fotoğraf 50 MB'tan büyük (sıra ${m.position}).`)
    const { ext, contentType } = fileTypeFromUrl(m.original_url, 'jpg')
    mainPath = storagePath(xTweetId, m.position, ext)
    await upload(mainPath, bytes, contentType)
  } else {
    // En yüksek kaliteden başla; 50 MB'ı geçen sürümleri atla.
    let bytes: Uint8Array | null = null
    for (const candidate of videoCandidates(raw as never, m.original_url)) {
      bytes = await download(candidate)
      if (bytes) break
    }
    if (!bytes) throw new Error(`Videonun hiçbir kalitesi 50 MB sınırına sığmıyor (sıra ${m.position}).`)
    mainPath = storagePath(xTweetId, m.position, 'mp4')
    await upload(mainPath, bytes, 'video/mp4')
  }

  let thumbPath: string | null = null
  if (m.original_thumbnail_url) {
    const bytes = await download(m.original_thumbnail_url)
    if (bytes) {
      const { ext, contentType } = fileTypeFromUrl(m.original_thumbnail_url, 'jpg')
      thumbPath = storagePath(xTweetId, m.position, ext, true)
      await upload(thumbPath, bytes, contentType)
    }
  }

  return { storage_path: mainPath, thumbnail_storage_path: thumbPath }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return fail(405, 'method_not_allowed', 'Sadece POST desteklenir.')

  // 1. Kimlik kontrolü
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return fail(401, 'unauthorized', 'Giriş yapmalısın.')
  const { data: userData, error: userError } = await admin.auth.getUser(token)
  if (userError || !userData.user) return fail(401, 'unauthorized', 'Oturum geçersiz, tekrar giriş yap.')
  if (userData.user.app_metadata?.role !== 'admin') return fail(403, 'forbidden', 'Bu işlem için admin yetkisi gerekir.')

  // 2. İsteği oku
  let body: { eventId?: string }
  try {
    body = await req.json()
  } catch {
    return fail(400, 'bad_request', 'İstek gövdesi {"eventId": "..."} biçiminde olmalı.')
  }
  if (!body.eventId) return fail(400, 'bad_request', 'eventId gerekli.')

  // 3. Olayı, taraf sayısını, tweet'i ve medyayı oku
  const { data: event } = await admin.from('events').select('id, status').eq('id', body.eventId).maybeSingle()
  if (!event) return fail(404, 'event_not_found', 'Olay bulunamadı.')
  if (event.status === 'published') return json({ alreadyPublished: true, eventId: event.id })
  if (event.status === 'fetched') {
    return fail(400, 'not_saved', 'Yayına almadan önce taslağı kaydetmelisin.')
  }

  const { count: sideCount } = await admin
    .from('sides')
    .select('id', { count: 'exact', head: true })
    .eq('event_id', event.id)
  if ((sideCount ?? 0) < 2) return fail(400, 'not_enough_sides', 'Yayına almak için en az 2 taraf gerekli.')

  const { data: tweets } = await admin.from('tweets').select('id, tweet_id, raw_json').eq('event_id', event.id)

  // 4. Henüz yüklenmemiş medyayı yükle (yüklenmişler atlanır)
  let uploaded = 0
  for (const tweet of tweets ?? []) {
    const { data: mediaRows } = await admin
      .from('tweet_media')
      .select('id, position, type, original_url, original_thumbnail_url, storage_path, thumbnail_storage_path')
      .eq('tweet_id', tweet.id)
      .is('storage_path', null)
      .order('position')

    for (const m of (mediaRows ?? []) as MediaRow[]) {
      try {
        const paths = await transferMedia(m, tweet.tweet_id, tweet.raw_json)
        const { error } = await admin.from('tweet_media').update(paths).eq('id', m.id)
        if (error) throw new Error(`Medya kaydı güncellenemedi: ${error.message}`)
        uploaded++
      } catch (e) {
        console.error('media transfer', e)
        // Olay taslak kalır; tekrar denendiğinde yüklenmiş medya atlanır.
        return fail(502, 'media_failed', `${(e as Error).message} Olay taslak olarak kaldı, tekrar deneyebilirsin.`)
      }
    }
  }

  // 5. En son yayına al. Trigger son kontrolü yapar.
  const { data: published, error: publishError } = await admin
    .from('events')
    .update({ status: 'published' })
    .eq('id', event.id)
    .select('id, status, published_at')
    .single()
  if (publishError) {
    console.error('publish', publishError)
    return fail(400, 'publish_rejected', publishError.message)
  }

  // 6. Kullanıcılara duyur (bildirim listesi + günlük sınırla push).
  // Hata yayını geri almaz; olay yayında kalır.
  const { data: pushed, error: fanoutError } = await admin.rpc('fanout_new_event', { p_event_id: event.id })
  if (fanoutError) console.error('fanout_new_event', fanoutError.message)

  return json({ alreadyPublished: false, event: published, uploadedMedia: uploaded, pushedUsers: pushed ?? 0 })
})
