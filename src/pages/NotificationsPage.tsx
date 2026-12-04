import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowRight, BellOff, CalendarDays, Check, CheckCheck, MessageCircle, Star, X, type LucideIcon } from 'lucide-react';
import { getNotifications } from '@/api/notifications';
import { qk } from '@/api/queryKeys';
import type { Notification, NotificationType } from '@/api/types';
import { useNotificationActions } from '@/components/notifications/useNotificationActions';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Segmented } from '@/components/ui/Segmented';
import { Skeleton } from '@/components/ui/Skeleton';
import { useUnreadNotifications } from '@/hooks/useBadges';
import { formatRelative } from '@/lib/format';

const PAGE_SIZE = 20;
type Filter = 'all' | 'unread';

const TYPE_STYLE: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  NEW_RENTAL_REQUEST: { icon: CalendarDays, tone: 'bg-primary-100 text-primary' },
  NEW_MESSAGE: { icon: MessageCircle, tone: 'bg-primary-100 text-primary' },
  RENTAL_REQUEST_APPROVED: { icon: Check, tone: 'bg-success-50 text-success' },
  RENTAL_REQUEST_REJECTED: { icon: X, tone: 'bg-danger-50 text-danger' },
  NEW_REVIEW: { icon: Star, tone: 'bg-warning-50 text-star' },
};

/** `data.requestId` → хүсэлт рүү, `data.conversationId` → чат руу (`screen_endpoint_map.md`). */
function linkOf(n: Notification): { to: string; label: string } | null {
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

/** 12 Мэдэгдэл — `GET /notifications`, шинэ нь socket `notification:new`-оор ирнэ (RealtimeProvider). */
export default function NotificationsPage() {
  const [params, setParams] = useSearchParams();
  const set = (patch: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null) next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true },
    );
  const filter: Filter = params.get('filter') === 'unread' ? 'unread' : 'all';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const unread = useUnreadNotifications();
  const { markOne, markAll } = useNotificationActions();
  const navigate = useNavigate();

  const list = useQuery({
    queryKey: [...qk.notifications, 'list', filter, page],
    queryFn: () => getNotifications({ unreadOnly: filter === 'unread', page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  const markRead = (n: Notification) => {
    if (!n.readAt) markOne.mutate(n);
  };
  const open = (n: Notification) => {
    markRead(n);
    const link = linkOf(n);
    if (link) navigate(link.to);
  };

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold tracking-snug text-text">Мэдэгдэл</h1>
          <p className="mt-1 text-[15px] text-muted">{unread > 0 ? `${unread} уншаагүй` : 'Бүгдийг уншсан'}</p>
        </div>
        <Button variant="ghost" size="sm" icon={CheckCheck} disabled={unread === 0} loading={markAll.isPending} onClick={() => markAll.mutate()}>
          Бүгдийг уншсан болгох
        </Button>
      </div>

      <Segmented
        className="mt-6"
        value={filter}
        onChange={(v) => set({ filter: v === 'all' ? null : v, page: null })}
        options={[
          { value: 'all', label: 'Бүгд' },
          { value: 'unread', label: 'Уншаагүй' },
        ]}
        aria-label="Шүүлтүүр"
      />

      <div className="mt-5">
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => void list.refetch()} />
        ) : !list.data ? (
          <ListSkeleton />
        ) : list.data.items.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface">
            <EmptyState
              icon={BellOff}
              title={filter === 'unread' ? 'Уншаагүй мэдэгдэл алга' : 'Мэдэгдэл алга'}
              description="Хүсэлт, мессеж, үнэлгээ ирэхэд энд харагдана."
            />
          </div>
        ) : (
          <ul className={`divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface ${list.isPlaceholderData ? 'opacity-60' : ''}`}>
            {list.data.items.map((n) => (
              <NotificationRow key={n.id} notification={n} onOpen={() => open(n)} onMarkRead={() => markRead(n)} />
            ))}
          </ul>
        )}
        {list.data && list.data.meta.totalPages > 1 && (
          <Pagination className="mt-6" page={page} totalPages={list.data.meta.totalPages} onChange={(p) => set({ page: p === 1 ? null : String(p) })} />
        )}
      </div>
    </div>
  );
}

function NotificationRow({ notification: n, onOpen, onMarkRead }: { notification: Notification; onOpen: () => void; onMarkRead: () => void }) {
  const style = TYPE_STYLE[n.type] ?? TYPE_STYLE.NEW_MESSAGE;
  const Icon = style.icon;
  const link = linkOf(n);
  const unread = !n.readAt;
  return (
    <li className={unread ? 'bg-primary-50' : ''}>
      <div
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
        className={`flex cursor-pointer gap-4 px-5 py-5 transition-colors sm:px-6 ${unread ? 'hover:bg-primary-100/40' : 'hover:bg-surface-2'}`}
      >
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.tone}`}>
          <Icon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-text">{n.title}</p>
          {n.body && <p className="mt-0.5 break-words text-sm text-text-2">{n.body}</p>}
          {link && (
            <Link
              to={link.to}
              onClick={(e) => {
                e.stopPropagation();
                onMarkRead();
              }}
              className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {link.label} <ArrowRight size={16} />
            </Link>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-xs text-subtle">{formatRelative(n.createdAt)}</span>
          {unread && <span className="h-[9px] w-[9px] rounded-full bg-primary" aria-label="Уншаагүй" />}
        </div>
      </div>
    </li>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-px overflow-hidden rounded-xl border border-border bg-surface">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex gap-4 px-6 py-5">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
