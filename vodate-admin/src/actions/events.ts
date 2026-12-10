import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getEvent, getEvents, updateEvent } from '../services/events'

export const eventKeys = {
  all: ['events'] as const,
  list: (page: number) => ['events', 'list', page] as const,
  detail: (id: string) => ['events', 'detail', id] as const,
}

export function useEvents(page: number) {
  return useQuery({
    queryKey: eventKeys.list(page),
    queryFn: () => getEvents(page),
    placeholderData: keepPreviousData,
  })
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: eventKeys.detail(id),
    queryFn: () => getEvent(id),
    enabled: id.length > 0,
  })
}

export function useUpdateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  })
}
