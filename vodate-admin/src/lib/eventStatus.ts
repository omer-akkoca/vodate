import type { EventStatus } from '../types/events'

export const eventStatusLabels: Record<EventStatus, string> = {
  published: 'Yayında',
  draft: 'Taslak',
  fetched: 'Çekildi',
}

export const eventStatusBadgeVariants: Record<EventStatus, 'default' | 'secondary' | 'outline'> = {
  published: 'default',
  draft: 'secondary',
  fetched: 'outline',
}
