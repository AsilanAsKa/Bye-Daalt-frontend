import { apiData, json, qs } from './client';
import type { Conversation, ConversationDetail, Message } from './types';

/** `POST /conversations` — байгаа чатыг эсвэл шинээр үүсгэж буцаана. */
export const startConversation = (listingId: number) =>
  apiData<Conversation>('/conversations', { method: 'POST', body: json({ listingId }) });

/** `GET /conversations` — сүүлд идэвхтэй нь эхэндээ. */
export const getConversations = () => apiData<Conversation[]>('/conversations');

/**
 * `GET /conversations/:id` — мессеж хуучнаас шинэ рүү.
 * Өмнөх мессежийг `before` = ачаалсан хамгийн хуучин мессежийн id-аар татна.
 * Уншсан төлөвийг автоматаар солихгүй → `markConversationRead`.
 */
export const getConversation = (id: number, params: { before?: number; limit?: number } = {}) =>
  apiData<ConversationDetail>(`/conversations/${id}${qs(params)}`);

/** `POST /conversations/:id/messages` — 1–2000 тэмдэгт. */
export const sendMessage = (id: number, body: string) =>
  apiData<Message>(`/conversations/${id}/messages`, { method: 'POST', body: json({ body }) });

/** `POST /conversations/:id/read` — чат харагдаж байх үед дуудна. */
export const markConversationRead = (id: number) =>
  apiData<null>(`/conversations/${id}/read`, { method: 'POST' });
