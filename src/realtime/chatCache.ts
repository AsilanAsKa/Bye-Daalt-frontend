import { useSyncExternalStore } from 'react';
import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { qk } from '@/api/queryKeys';
import type { Conversation, ConversationDetail, Message } from '@/api/types';

/**
 * Чатын TanStack cache-ийг REST хариу болон socket үйл явдлаар шинэчлэх туслахууд.
 * Мессежийг үргэлж `id`-аар нь давхардлаас шүүнэ (илгээгчийн бусад tab-д ч socket ирдэг).
 */

/** `GET /conversations/:id` хуудаснууд: [0] нь хамгийн шинэ, дараагийнх нь `before`-оор татсан хуучин. */
export type ThreadData = InfiniteData<ConversationDetail, number | undefined>;

/** Хуучнаас шинэ рүү эрэмбэлсэн бүх мессеж. */
export function threadMessages(data: ThreadData | undefined): Message[] {
  if (!data) return [];
  return data.pages
    .slice()
    .reverse()
    .flatMap((p) => p.messages.items);
}

/** Нээлттэй чатын cache-д мессеж нэмнэ (байвал алгасна). */
export function appendMessage(qc: QueryClient, conversationId: number, message: Message) {
  qc.setQueryData<ThreadData>(qk.conversation(conversationId), (data) => {
    if (!data || data.pages.length === 0) return data;
    if (data.pages.some((p) => p.messages.items.some((m) => m.id === message.id))) return data;
    const [newest, ...rest] = data.pages;
    const items = [...newest.messages.items, message].sort((a, b) => a.id - b.id);
    return { ...data, pages: [{ ...newest, messages: { ...newest.messages, items } }, ...rest] };
  });
}

/**
 * Чатын жагсаалтад сүүлийн мессежийг тавьж, дээш нь гаргана.
 * Жагсаалтад байхгүй (шинэ) чат бол false → дуудсан тал нь жагсаалтыг дахин татна.
 */
export function bumpConversation(qc: QueryClient, conversationId: number, message: Message, countUnread: boolean): boolean {
  let found = false;
  qc.setQueryData<Conversation[]>(qk.conversations, (list) => {
    if (!list) return list;
    const current = list.find((c) => c.id === conversationId);
    if (!current) return list;
    found = true;
    if (current.lastMessage && current.lastMessage.id >= message.id) return list;
    const updated: Conversation = {
      ...current,
      lastMessage: message,
      lastMessageAt: message.createdAt,
      unreadCount: current.unreadCount + (countUnread ? 1 : 0),
    };
    return [updated, ...list.filter((c) => c.id !== conversationId)];
  });
  return found;
}

/** `POST /conversations/:id/read`-ийн дараа уншаагүйн тоог 0 болгоно. */
export function clearUnread(qc: QueryClient, conversationId: number) {
  qc.setQueryData<Conversation[]>(qk.conversations, (list) =>
    list?.map((c) => (c.id === conversationId && c.unreadCount ? { ...c, unreadCount: 0 } : c)),
  );
}

// ------------------------------------------------------------------ нээлттэй чат

/**
 * Одоо дэлгэцэн дээр нээлттэй байгаа чат. Socket-оор ирсэн мессежийг
 * «уншаагүй» гэж тоолохгүй (ChatPage тэр даруй `/read` дуудна).
 */
let activeConversationId: number | null = null;
export const setActiveConversation = (id: number | null) => {
  activeConversationId = id;
};
export const isViewing = (id: number) => activeConversationId === id && document.visibilityState === 'visible';

// ------------------------------------------------------------------ «Харсан»

/**
 * Нөгөө хүн чатыг хэзээ уншсан (`conversation:read`). REST хариунд энэ талбар
 * байхгүй тул зөвхөн энэ session-д socket-оор ирсэн утгыг санана.
 */
const seen = new Map<number, string>();
const listeners = new Set<() => void>();

export function setSeen(conversationId: number, readAt: string) {
  const prev = seen.get(conversationId);
  if (prev && prev >= readAt) return;
  seen.set(conversationId, readAt);
  listeners.forEach((l) => l());
}

export function clearSeen() {
  seen.clear();
  listeners.forEach((l) => l());
}

export function useSeenAt(conversationId: number): string | undefined {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => seen.get(conversationId),
  );
}
