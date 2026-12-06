import { CalendarDays, Check, MessageCircle, Star, X, type LucideIcon } from 'lucide-react';
import type { Notification, NotificationType } from '@/api/types';

// Мэдэгдлийн жагсаалт (12) болон хонхны dropdown хоёр ижил дүрслэл, холбоос ашиглана.

const TYPE_STYLE: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  NEW_RENTAL_REQUEST: { icon: CalendarDays, tone: 'bg-primary-100 text-primary' },
  NEW_MESSAGE: { icon: MessageCircle, tone: 'bg-primary-100 text-primary' },
  RENTAL_REQUEST_APPROVED: { icon: Check, tone: 'bg-success-50 text-success' },
  RENTAL_REQUEST_REJECTED: { icon: X, tone: 'bg-danger-50 text-danger' },
  NEW_REVIEW: { icon: Star, tone: 'bg-warning-50 text-star' },
};

/** `data.requestId` → хүсэлт рүү, `data.conversationId` → чат руу (`screen_endpoint_map.md`). */
export function linkOf(n: Notification): { to: string; label: string } | null {
  const d = n.data ?? {};
  switch (n.type) {
    case 'NEW_RENTAL_REQUEST':
      return d.requestId ? { to: '/dashboard?tab=received', label: 'Хүсэлтийг харах' } : null;
    case 'RENTAL_REQUEST_APPROVED':
      return d.requestId ? { to: '/dashboard?tab=sent&status=APPROVED', label: 'Үнэлгээ үлдээх' } : null;
    case 'RENTAL_REQUEST_REJECTED':
      return d.requestId ? { to: '/dashboard?tab=sent&status=REJECTED', label: 'Хүсэлтийг харах' } : null;
    case 'NEW_MESSAGE':
      return d.conversationId ? { to: `/chat/${d.conversationId}`, label: 'Хариулах' } : null;
    case 'NEW_REVIEW':
      return { to: '/profile', label: 'Үнэлгээгээ харах' };
  }
}

export function typeStyle(n: Notification) {
  return TYPE_STYLE[n.type] ?? TYPE_STYLE.NEW_MESSAGE;
}
