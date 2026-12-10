import { supabase } from '../lib/supabase'
import type { EventDetail, EventListItem, EventPage, EventUpdate } from '../types/events'

export const EVENTS_PAGE_SIZE = 20

const EVENT_LIST_COLUMNS =
  'id, title, status, voting_open, created_at, published_at, category:categories(name)'

const EVENT_DETAIL_COLUMNS =
  'id, title, summary, status, voting_open, voting_closed_at, category_id, created_at, updated_at, published_at'

/** page 1'den başlar. */
export async function getEvents(page: number): Promise<EventPage> {
  const from = (page - 1) * EVENTS_PAGE_SIZE
  const { data, error, count } = await supabase
    .from('events')
    .select(EVENT_LIST_COLUMNS, { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id')
    .range(from, from + EVENTS_PAGE_SIZE - 1)
  if (error) throw error
  return { items: data as unknown as EventListItem[], total: count ?? 0 }
}

export async function getEvent(id: string): Promise<EventDetail> {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_DETAIL_COLUMNS)
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export type UpdateEventInput = { id: string; values: EventUpdate }

// Yayına alma, kategori zorunluluğu ve voting_closed_at kuralları DB'deki events_guard tetikleyicisinde.
export async function updateEvent({ id, values }: UpdateEventInput): Promise<EventDetail> {
  const { data, error } = await supabase
    .from('events')
    .update(values)
    .eq('id', id)
    .select(EVENT_DETAIL_COLUMNS)
    .single()
  if (error) throw error
  return data
}
