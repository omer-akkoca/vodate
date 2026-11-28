import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signInWithEmail, signInWithGoogle, signOut } from '../services/auth'

export function useSignInWithEmail() {
  return useMutation({ mutationFn: signInWithEmail })
}

export function useSignInWithGoogle() {
  return useMutation({ mutationFn: signInWithGoogle })
}

export function useSignOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => queryClient.clear(),
  })
}
