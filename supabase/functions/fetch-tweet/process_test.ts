import { deepStrictEqual as assertEquals } from 'node:assert'
import { cleanText, extractTweetId, processTweet } from './process.ts'

Deno.test('extractTweetId', () => {
  assertEquals(extractTweetId('https://x.com/kafaparanoyakk_/status/2113327973063332034'), '2113327973063332034')
  assertEquals(extractTweetId('https://twitter.com/a/status/123?s=20&t=abc'), '123')
  assertEquals(extractTweetId('https://mobile.twitter.com/a/statuses/456'), '456')
  assertEquals(extractTweetId('https://x.com/i/web/status/789'), '789')
  assertEquals(extractTweetId('https://fxtwitter.com/a/status/42/photo/1'), '42')
  assertEquals(extractTweetId('https://x.com/kullanici'), null)
})

Deno.test('cleanText: medya linki silinir, diğer link açılır, entity çözülür', () => {
  const text = 'Bu &amp; şu &gt; o https://t.co/aaa bak https://t.co/media'
  const out = cleanText(text, [
    { start: 0, end: 0, url: 'https://t.co/aaa', expanded_url: 'https://ornek.com/haber', display_url: 'ornek.com/haber' },
    { start: 0, end: 0, url: 'https://t.co/media', expanded_url: 'https://x.com/a/status/1/photo/1', display_url: 'pic.x.com/xyz' },
  ])
  assertEquals(out, 'Bu & şu > o https://ornek.com/haber bak')
})

Deno.test('processTweet: video + uzun metin + avatar', () => {
  const p = processTweet({
    data: {
      id: '10',
      text: 'kısa… https://t.co/m',
      author_id: 'u1',
      created_at: '2026-11-20T10:00:00.000Z',
      note_tweet: { text: 'Bu tam uzun metin https://t.co/m' },
      entities: { urls: [{ start: 0, end: 0, url: 'https://t.co/m', display_url: 'pic.x.com/v' }] },
      attachments: { media_keys: ['7_1'] },
    },
    includes: {
      users: [{ id: 'u1', username: 'ali', name: 'Ali', profile_image_url: 'https://pbs.twimg.com/p/a_normal.jpg' }],
      media: [{
        media_key: '7_1', type: 'video', preview_image_url: 'https://pbs.twimg.com/thumb.jpg', width: 1280, height: 720,
        variants: [
          { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/pl.m3u8' },
          { content_type: 'video/mp4', bit_rate: 832000, url: 'https://video.twimg.com/low.mp4' },
          { content_type: 'video/mp4', bit_rate: 2176000, url: 'https://video.twimg.com/high.mp4' },
        ],
      }],
    },
  })
  assertEquals(p.text, 'Bu tam uzun metin')
  assertEquals(p.type, 'video')
  assertEquals(p.media[0].original_url, 'https://video.twimg.com/high.mp4')
  assertEquals(p.media[0].original_thumbnail_url, 'https://pbs.twimg.com/thumb.jpg')
  assertEquals(p.author_avatar, 'https://pbs.twimg.com/p/a_400x400.jpg')
  assertEquals(p.url, 'https://x.com/ali/status/10')
})

Deno.test('processTweet: fotoğraf + GIF = mixed, medyasız = text', () => {
  const base = { id: '1', text: 'x', author_id: 'u', created_at: '2026-01-01T00:00:00Z' }
  const users = [{ id: 'u', username: 'u' }]
  const mixed = processTweet({
    data: { ...base, attachments: { media_keys: ['a', 'b'] } },
    includes: {
      users,
      media: [
        { media_key: 'a', type: 'photo', url: 'https://pbs.twimg.com/a.jpg' },
        { media_key: 'b', type: 'animated_gif', variants: [{ content_type: 'video/mp4', bit_rate: 0, url: 'https://video.twimg.com/g.mp4' }] },
      ],
    },
  })
  assertEquals(mixed.type, 'mixed')
  assertEquals(mixed.media.map((m) => m.type), ['photo', 'gif'])
  assertEquals(processTweet({ data: base, includes: { users } }).type, 'text')
})
