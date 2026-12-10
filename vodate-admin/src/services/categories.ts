import { supabase } from '../lib/supabase'
import type { Category, CategoryUpdate } from '../types/categories'

const CATEGORY_COLUMNS =
  'id, slug, name, description, emoji, position, is_active, created_at, updated_at'

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select(CATEGORY_COLUMNS)
    .order('position')
    .order('id')
  if (error) throw error
  return data
}

export async function getCategory(id: number): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .select(CATEGORY_COLUMNS)
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createCategory(values: CategoryUpdate): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert(values)
    .select(CATEGORY_COLUMNS)
    .single()
  if (error) throw error
  return data
}

export type UpdateCategoryInput = { id: number; values: CategoryUpdate }

export async function updateCategory({ id, values }: UpdateCategoryInput): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(values)
    .eq('id', id)
    .select(CATEGORY_COLUMNS)
    .single()
  if (error) throw error
  return data
}

export type SetCategoryActiveInput = { id: number; isActive: boolean }

// Kategoriler olaylar tarafından referanslandığı için silinmez; pasif/aktif yapılır.
export async function setCategoryActive({ id, isActive }: SetCategoryActiveInput): Promise<void> {
  const { error } = await supabase.from('categories').update({ is_active: isActive }).eq('id', id)
  if (error) throw error
}
