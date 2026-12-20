// send-push: Veritabanının (pg_net) istediği push bildirimlerini Expo Push API ile gönderir.
// Sadece veritabanı çağırır: istek, Vault'taki push_webhook_secret ile aynı
// PUSH_WEBHOOK_SECRET'ı x-push-secret başlığında taşımalı.
//
// Gövde: { type, user_ids: uuid[], actor_id?, message_id?, event_id? }
// Engel / silinmiş hesap / tercih kontrolleri veritabanında yapılmıştır;
// burada sadece metin kurulur, önizleme tercihi uygulanır ve geçersiz token'lar silinir.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { buildPushText, type PushType, toLocale } from './templates.ts'

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send'
const EXPO_BATCH_SIZE = 100
const PUSH_TYPES: readonly PushType[] = ['message_request', 'new_message', 'request_accepted', 'new_event']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

interface PushRequest {
  type: PushType
  userIds: string[]
  actorId: string | null
  messageId: string | null
  eventId: string | null
}

interface ExpoMessage {
  to: string
  title: string
  body: string
  data: Record<string, string>
  sound: 'default'
  channelId: 'messages' | 'events'
  priority: 'high' | 'default'
}

interface ExpoTicket {
  status: 'ok' | 'error'
  details?: { error?: string }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const optionalUuid = (value: unknown): string | null => (typeof value === 'string' && UUID.test(value) ? value : null)

const parseRequest = (raw: unknown): PushRequest | null => {
  if (!raw || typeof raw !== 'object') return null
  const body = raw as Record<string, unknown>
  const type = PUSH_TYPES.find((t) => t === body.type)
  if (!type || !Array.isArray(body.user_ids)) return null
  const userIds = body.user_ids.filter((id): id is string => typeof id === 'string' && UUID.test(id))
  if (userIds.length === 0) return null
  return {
    type,
    userIds,
    actorId: optionalUuid(body.actor_id),
    messageId: optionalUuid(body.message_id),
    eventId: optionalUuid(body.event_id),
  }
}

/** Zamanlama saldırısına karşı sabit süreli karşılaştırma. */
const safeEqual = (a: string, b: string) => {
  const enc = new TextEncoder()
  const x = enc.encode(a)
  const y = enc.encode(b)
  if (x.length !== y.length) return false
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

const loadContext = async (req: PushRequest) => {
  const [actor, message, event, previews] = await Promise.all([
    req.actorId
      ? admin.from('profiles').select('username').eq('id', req.actorId).maybeSingle()
      : Promise.resolve({ data: null }),
    req.messageId
      ? admin.from('messages').select('body').eq('id', req.messageId).maybeSingle()
      : Promise.resolve({ data: null }),
    req.eventId
      ? admin.from('events').select('title, summary').eq('id', req.eventId).maybeSingle()
      : Promise.resolve({ data: null }),
    req.messageId
      ? admin.from('profile_private').select('id, notify_message_preview').in('id', req.userIds)
      : Promise.resolve({ data: [] }),
  ])

  const previewOn = new Set(
    ((previews.data ?? []) as { id: string; notify_message_preview: boolean }[])
      .filter((row) => row.notify_message_preview)
      .map((row) => row.id),
  )
  const eventRow = event.data as { title: string | null; summary: string | null } | null

  return {
    actorUsername: (actor.data as { username: string | null } | null)?.username ?? null,
    messageBody: (message.data as { body: string } | null)?.body ?? null,
    eventTitle: eventRow?.title ?? eventRow?.summary ?? null,
    previewOn,
  }
}

const sendBatch = async (messages: ExpoMessage[]): Promise<ExpoTicket[]> => {
  const accessToken = Deno.env.get('EXPO_ACCESS_TOKEN')
  const res = await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(messages),
  })
  if (!res.ok) throw new Error(`Expo push ${res.status}`)
  const payload = (await res.json()) as { data?: ExpoTicket[] }
  return payload.data ?? []
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  const secret = Deno.env.get('PUSH_WEBHOOK_SECRET')
  const given = req.headers.get('x-push-secret') ?? ''
  if (!secret || !safeEqual(given, secret)) return json({ error: 'unauthorized' }, 401)

  let pushReq: PushRequest | null
  try {
    pushReq = parseRequest(await req.json())
  } catch {
    pushReq = null
  }
  if (!pushReq) return json({ error: 'bad_request' }, 400)

  const { data: tokens, error: tokenError } = await admin
    .from('push_tokens')
    .select('token, user_id, locale')
    .in('user_id', pushReq.userIds)
  if (tokenError) {
    console.error('push_tokens', tokenError.message)
    return json({ error: 'tokens_failed' }, 500)
  }
  if (!tokens || tokens.length === 0) return json({ sent: 0 })

  const ctx = await loadContext(pushReq)
  const isMessage = pushReq.type !== 'new_event'

  const messages: ExpoMessage[] = tokens.map((t) => {
    const text = buildPushText(pushReq.type, toLocale(t.locale), {
      actorUsername: ctx.actorUsername,
      messageBody: ctx.previewOn.has(t.user_id) ? ctx.messageBody : null,
      eventTitle: ctx.eventTitle,
    })
    const data: Record<string, string> = { type: pushReq.type }
    if (pushReq.actorId) data.userId = pushReq.actorId
    if (pushReq.eventId) data.eventId = pushReq.eventId
    return {
      to: t.token,
      ...text,
      data,
      sound: 'default',
      channelId: isMessage ? 'messages' : 'events',
      priority: isMessage ? 'high' : 'default',
    }
  })

  const invalid: string[] = []
  let sent = 0
  for (let i = 0; i < messages.length; i += EXPO_BATCH_SIZE) {
    const batch = messages.slice(i, i + EXPO_BATCH_SIZE)
    try {
      const tickets = await sendBatch(batch)
      tickets.forEach((ticket, index) => {
        if (ticket.status === 'ok') sent++
        else if (ticket.details?.error === 'DeviceNotRegistered') invalid.push(batch[index].to)
      })
    } catch (e) {
      console.error('expo push', (e as Error).message)
    }
  }

  if (invalid.length > 0) {
    const { error } = await admin.from('push_tokens').delete().in('token', invalid)
    if (error) console.error('delete invalid tokens', error.message)
  }

  return json({ sent, removed: invalid.length })
})
