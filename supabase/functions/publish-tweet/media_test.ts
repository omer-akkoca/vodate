import { deepStrictEqual as assertEquals } from 'node:assert'
import { fileTypeFromUrl, photoOriginalUrl, storagePath, videoCandidates } from './media.ts'

Deno.test('videoCandidates: mp4 sürümleri yüksekten düşüğe', () => {
  const raw = {
    includes: {
      media: [{
        media_key: '7_1',
        type: 'video',
        variants: [
          { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/pl.m3u8' },
          { content_type: 'video/mp4', bit_rate: 832000, url: 'https://video.twimg.com/mid.mp4' },
          { content_type: 'video/mp4', bit_rate: 2176000, url: 'https://video.twimg.com/high.mp4' },
          { content_type: 'video/mp4', bit_rate: 256000, url: 'https://video.twimg.com/low.mp4' },
        ],
      }],
    },
  }
  assertEquals(videoCandidates(raw, 'https://video.twimg.com/high.mp4'), [
    'https://video.twimg.com/high.mp4',
    'https://video.twimg.com/mid.mp4',
    'https://video.twimg.com/low.mp4',
  ])
  assertEquals(videoCandidates({}, 'https://video.twimg.com/x.mp4'), ['https://video.twimg.com/x.mp4'])
})

Deno.test('photoOriginalUrl', () => {
  assertEquals(photoOriginalUrl('https://pbs.twimg.com/media/A.jpg'), 'https://pbs.twimg.com/media/A.jpg?name=orig')
  assertEquals(photoOriginalUrl('https://pbs.twimg.com/media/A?format=jpg'), 'https://pbs.twimg.com/media/A?format=jpg')
})

Deno.test('fileTypeFromUrl ve storagePath', () => {
  assertEquals(fileTypeFromUrl('https://pbs.twimg.com/media/A.png', 'jpg'), { ext: 'png', contentType: 'image/png' })
  assertEquals(fileTypeFromUrl('https://video.twimg.com/v.mp4?tag=12', 'mp4'), { ext: 'mp4', contentType: 'video/mp4' })
  assertEquals(fileTypeFromUrl('https://pbs.twimg.com/media/A', 'jpg'), { ext: 'jpg', contentType: 'image/jpeg' })
  assertEquals(storagePath('2113', 0, 'jpg'), 'tweets/2113/0.jpg')
  assertEquals(storagePath('2113', 1, 'jpg', true), 'tweets/2113/1_thumb.jpg')
})
