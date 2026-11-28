import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !key) {
  throw new Error('VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY .env.local içinde tanımlı olmalı.')
}

export const supabase = createClient(url, key)
