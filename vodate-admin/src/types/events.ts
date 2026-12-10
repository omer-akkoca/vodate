export type EventStatus = 'fetched' | 'draft' | 'published'

export type EventListItem = {
  id: string
  title: string | null
  status: EventStatus
  voting_open: boolean
  created_at: string
  published_at: string | null
  category: { name: string } | null
}

export type EventPage = {
  items: EventListItem[]
  total: number
}

export type EventDetail = {
  id: string
  title: string | null
  summary: string | null
  status: EventStatus
  voting_open: boolean
  voting_closed_at: string | null
  category_id: number | null
  created_at: string
  updated_at: string
  published_at: string | null
}

export type EventUpdate = Pick<EventDetail, 'title' | 'status' | 'voting_open' | 'category_id'>
