import { z } from 'zod'

// Veritabanındaki CHECK kısıtlarıyla aynı kurallar.
export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Ad en az 2 karakter olmalı')
    .max(50, 'Ad en fazla 50 karakter olabilir'),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{2,40}$/, 'Slug 2-40 karakter olmalı; yalnızca küçük harf, rakam ve tire'),
  description: z.string().trim(),
  emoji: z.string().trim(),
  position: z
    .number({ error: 'Sıra gerekli' })
    .int('Sıra tam sayı olmalı')
    .min(0, 'Sıra 0 veya daha büyük olmalı')
    .max(32767, 'Sıra çok büyük'),
})

export type CategoryFormValues = z.infer<typeof categorySchema>
