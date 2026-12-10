import { z } from 'zod'

export const EVENT_STATUSES = ['fetched', 'draft', 'published'] as const

/** Select'te "kategori yok" seçeneği (Radix Select boş string değer kabul etmiyor). */
export const NO_CATEGORY = 'none'

export const eventSchema = z
  .object({
    title: z.string().trim().max(200, 'Başlık en fazla 200 karakter olabilir'),
    status: z.enum(EVENT_STATUSES),
    voting_open: z.boolean(),
    category_id: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.status !== 'fetched' && values.title.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['title'], message: 'Başlık gerekli' })
    }
    if (values.status === 'published' && values.category_id === NO_CATEGORY) {
      ctx.addIssue({
        code: 'custom',
        path: ['category_id'],
        message: 'Yayındaki bir olayın kategorisi olmalı',
      })
    }
  })

export type EventFormValues = z.infer<typeof eventSchema>
