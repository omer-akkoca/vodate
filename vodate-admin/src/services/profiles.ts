import { supabase } from '../lib/supabase'
import type { Profile } from '../types/profiles'

export async function getProfile(id: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, avatar_url, created_at, updated_at')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}
