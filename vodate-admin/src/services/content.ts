import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { FetchTweetResponse, PublishTweetResponse } from '../types/content'

export class FetchTweetError extends Error {
  code: string | null

  constructor(code: string | null, message: string) {
    super(message)
    this.name = 'FetchTweetError'
    this.code = code
  }
}

export class PublishTweetError extends Error {
  code: string | null

  constructor(code: string | null, message: string) {
    super(message)
    this.name = 'PublishTweetError'
    this.code = code
  }
}

export async function fetchTweet(url: string): Promise<FetchTweetResponse> {
  const { data, error } = await supabase.functions.invoke<FetchTweetResponse>('fetch-tweet', {
    body: { url },
  })

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null)
      throw new FetchTweetError(body?.error ?? null, body?.message ?? error.message)
    }
    throw error
  }

  return data as FetchTweetResponse
}

export async function publishTweet(eventId: string): Promise<PublishTweetResponse> {
  const { data, error } = await supabase.functions.invoke<PublishTweetResponse>('publish-tweet', {
    body: { eventId },
  })

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null)
      throw new PublishTweetError(body?.error ?? null, body?.message ?? error.message)
    }
    throw error
  }

  return data as PublishTweetResponse
}

export type SaveEventDraftInput = {
  eventId: string
  title: string
  summary: string
  sides: { name: string; description: string }[]
}

export async function saveEventDraft({ eventId, title, summary, sides }: SaveEventDraftInput) {
  const { error } = await supabase.rpc('save_event_draft', {
    p_event_id: eventId,
    p_title: title,
    p_summary: summary,
    p_sides: sides,
  })
  if (error) throw error
}
