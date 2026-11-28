import { z } from 'zod'

export const fetchTweetSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, 'Link gerekli')
    .pipe(z.url('Geçerli bir link girin')),
})

export type FetchTweetFormValues = z.infer<typeof fetchTweetSchema>

export const partySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ad gerekli')
    .max(100, 'Ad en fazla 100 karakter olabilir'),
  description: z.string().trim().optional(),
})

export const partiesSchema = z.object({
  event_id: z.string().min(1),
  // Boş metin ('') gönderilirse başlık/özet "yok" olarak kaydedilir.
  title: z.string().trim(),
  summary: z.string().trim(),
  parties: z.array(partySchema).min(2, 'En az 2 taraf gerekli'),
})

export type PartiesFormValues = z.infer<typeof partiesSchema>
