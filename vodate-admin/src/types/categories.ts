export type Category = {
  id: number
  slug: string
  name: string
  description: string | null
  emoji: string | null
  position: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export type CategoryUpdate = Pick<Category, 'slug' | 'name' | 'description' | 'emoji' | 'position'>
