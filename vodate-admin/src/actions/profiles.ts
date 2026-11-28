import { useQuery } from '@tanstack/react-query'
import { getProfile } from '../services/profiles'

export const profileKeys = {
  all: ['profiles'] as const,
  detail: (id: string) => ['profiles', id] as const,
}

export function useProfile(id: string | undefined) {
  return useQuery({
    queryKey: profileKeys.detail(id ?? ''),
    queryFn: () => getProfile(id!),
    enabled: !!id,
    staleTime: 30 * 60 * 1000,
  })
}
