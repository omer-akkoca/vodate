// Bildirim metinleri. Uygulamadaki i18n'e erişilemediği için tr/en burada.

export type PushType = 'message_request' | 'new_message' | 'request_accepted' | 'new_event'
export type PushLocale = 'tr' | 'en'

export interface PushContext {
  /** Mesajı gönderen / isteği kabul eden. */
  actorUsername?: string | null
  /** Mesaj metni; alıcı önizlemeyi kapattıysa verilmez. */
  messageBody?: string | null
  eventTitle?: string | null
}

export interface PushText {
  title: string
  body: string
}

/** Bildirim gövdesi bu uzunluktan sonra "…" ile kesilir. */
export const MAX_BODY_LENGTH = 140

export const truncate = (text: string, max = MAX_BODY_LENGTH): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean
}

const strings = {
  tr: {
    someone: 'Biri',
    requestTitle: 'Yeni mesaj isteği',
    requestBody: (u: string) => `${u} sana mesaj göndermek istiyor`,
    newMessage: 'Yeni mesaj',
    acceptedTitle: 'Mesaj isteğin kabul edildi',
    acceptedBody: (u: string) => `${u} ile artık mesajlaşabilirsin`,
    eventTitle: 'Yeni tartışma',
    eventFallback: 'Gündemde yeni bir tartışma var. Sence kim haklı?',
  },
  en: {
    someone: 'Someone',
    requestTitle: 'New message request',
    requestBody: (u: string) => `${u} wants to message you`,
    newMessage: 'New message',
    acceptedTitle: 'Message request accepted',
    acceptedBody: (u: string) => `You can now message ${u}`,
    eventTitle: 'New debate',
    eventFallback: "There's a new debate trending. Who do you think is right?",
  },
} as const

export const toLocale = (value: string | null | undefined): PushLocale => (value === 'en' ? 'en' : 'tr')

export const buildPushText = (type: PushType, locale: PushLocale, ctx: PushContext): PushText => {
  const s = strings[locale]
  const user = ctx.actorUsername ? `@${ctx.actorUsername}` : s.someone
  const preview = ctx.messageBody ? truncate(ctx.messageBody) : null

  switch (type) {
    case 'message_request':
      return { title: s.requestTitle, body: preview ? `${user}: ${preview}` : s.requestBody(user) }
    case 'new_message':
      return { title: user, body: preview ?? s.newMessage }
    case 'request_accepted':
      return { title: s.acceptedTitle, body: s.acceptedBody(user) }
    case 'new_event':
      return { title: s.eventTitle, body: ctx.eventTitle ? truncate(ctx.eventTitle) : s.eventFallback }
  }
}
