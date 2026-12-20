import { deepStrictEqual as assertEquals } from 'node:assert'
import { buildPushText, MAX_BODY_LENGTH, toLocale, truncate } from './templates.ts'

Deno.test('truncate: kısa metne dokunmaz, boşlukları sadeleştirir', () => {
  assertEquals(truncate('  selam\n  nasılsın '), 'selam nasılsın')
})

Deno.test('truncate: uzun metni … ile keser', () => {
  const out = truncate('a'.repeat(MAX_BODY_LENGTH + 10))
  assertEquals(out.length, MAX_BODY_LENGTH)
  assertEquals(out.endsWith('…'), true)
})

Deno.test('toLocale: bilinmeyen dil tr olur', () => {
  assertEquals(toLocale('en'), 'en')
  assertEquals(toLocale('de'), 'tr')
  assertEquals(toLocale(null), 'tr')
})

Deno.test('message_request: önizleme varsa mesajı gösterir', () => {
  assertEquals(buildPushText('message_request', 'tr', { actorUsername: 'ayse', messageBody: 'selam' }), {
    title: 'Yeni mesaj isteği',
    body: '@ayse: selam',
  })
})

Deno.test('message_request: önizleme kapalıysa mesajı göstermez', () => {
  assertEquals(buildPushText('message_request', 'en', { actorUsername: 'ayse' }), {
    title: 'New message request',
    body: '@ayse wants to message you',
  })
})

Deno.test('new_message: başlık kullanıcı adı, gövde mesaj ya da genel metin', () => {
  assertEquals(buildPushText('new_message', 'tr', { actorUsername: 'ali', messageBody: 'naber' }), {
    title: '@ali',
    body: 'naber',
  })
  assertEquals(buildPushText('new_message', 'tr', { actorUsername: 'ali' }), { title: '@ali', body: 'Yeni mesaj' })
})

Deno.test('kullanıcı adı yoksa genel ifade kullanılır', () => {
  assertEquals(buildPushText('request_accepted', 'tr', {}).body, 'Biri ile artık mesajlaşabilirsin')
})

Deno.test('new_event: başlık yoksa genel metin', () => {
  assertEquals(buildPushText('new_event', 'en', { eventTitle: 'X vs Y' }).body, 'X vs Y')
  assertEquals(buildPushText('new_event', 'tr', {}).title, 'Yeni tartışma')
})
