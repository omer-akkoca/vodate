import { useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchTweet, publishTweet, saveEventDraft } from '../services/content'

export const contentKeys = {
  all: ['content'] as const,
}

export function useFetchTweet() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fetchTweet,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.all }),
  })
}

export function usePublishTweet() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: publishTweet,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.all }),
  })
}

export function useSaveEventDraft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveEventDraft,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.all }),
  })
}
