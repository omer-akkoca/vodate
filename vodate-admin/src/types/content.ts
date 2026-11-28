export type FetchTweetErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'invalid_url'
  | 'tweet_not_found'
  | 'rate_limited'
  | 'x_api_error'

export type PublishTweetErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'not_enough_sides'
  | 'media_failed'
  | 'event_not_found'
  | 'publish_rejected'

export type TweetType = 'text' | 'photo' | 'video' | 'mixed'
export type TweetMediaType = 'photo' | 'video' | 'gif'
// fetched: fetch-tweet çekti, henüz kaydedilmedi.
// draft: save_event_draft ile başlık, özet ve en az 2 taraf kaydedildi.
// published: publish-tweet yayına aldı.
export type ContentEventStatus = 'fetched' | 'draft' | 'published'

export type ContentEvent = {
  id: string
  title: string | null
  summary: string | null
  status: ContentEventStatus
}

export type Tweet = {
  id: string
  tweet_id: string
  url: string
  type: TweetType
  text: string
  author_username: string
  author_name: string
  author_avatar: string | null
  tweeted_at: string
}

export type TweetMedia = {
  position: number
  type: TweetMediaType
  original_url: string
  original_thumbnail_url: string | null
  width: number | null
  height: number | null
}

export type Side = {
  id: string
  name: string
  description: string | null
  position: number
}

export type FetchTweetResponse = {
  alreadyExisted: boolean
  event: ContentEvent
  tweet: Tweet
  media: TweetMedia[]
  sides: Side[]
}

export type PublishTweetResponse = {
  alreadyPublished: boolean
  event: ContentEvent
  uploadedMedia: unknown[]
}
