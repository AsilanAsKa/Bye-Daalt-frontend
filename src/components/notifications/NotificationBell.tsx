import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bell, BellOff, CheckCheck } from 'lucide-react';
import { getNotifications } from '@/api/notifications';
import { qk } from '@/api/queryKeys';
import type { Notification } from '@/api/types';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatRelative } from '@/lib/format';
import { errorMessage } from '@/lib/errors';
import { linkOf, typeStyle } from './notificationMeta';
import { useNotificationActions } from './useNotificationActions';

const RECENT = 8;

/**
 * Толгойн хонх: дарахад сүүлийн мэдэгдлүүд dropdown-оор гарна (шинэ хуудас руу шилжихгүй).
 * Бүтэн жагсаалт, шүүлтүүр нь `/notifications` хуудсанд.
 */
export function NotificationBell({ count, transparent }: { count: number; transparent: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { markOne, markAll } = useNotificationActions();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // `qk.notifications`-ийн дор тул шинэ мэдэгдэл ирэх, уншсан болгоход автоматаар шинэчлэгдэнэ.
  const recent = useQuery({
    queryKey: [...qk.notifications, 'recent'],
    queryFn: () => getNotifications({ page: 1, limit: RECENT }),
    enabled: open,
  });

  const openItem = (n: Notification) => {
    if (!n.readAt) markOne.mutate(n);
    const link = linkOf(n);
    setOpen(false);
    if (link) navigate(link.to);
  };

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`relative flex rounded-full border p-[9px] ${
          transparent
            ? 'border-surface/30 text-surface hover:bg-surface/10'
            : 'border-border text-text-2 hover:bg-surface-2'
        } ${open && !transparent ? 'bg-surface-2' : ''}`}
        aria-label={count > 0 ? `Мэдэгдэл, ${count} уншаагүй` : 'Мэдэгдэл'}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Bell size={20} />
        {count > 0 && (
          <span className="absolute left-6 top-1.5 h-[9px] w-[9px] rounded-full border-2 border-surface bg-accent" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Мэдэгдэл"
          className="fixed inset-x-3 top-16 z-50 flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-popover sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-[380px]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <p className="text-[15px] font-bold text-text">
              Мэдэгдэл
              {count > 0 && <span className="ml-1.5 text-sm font-medium text-muted">({count} уншаагүй)</span>}
            </p>
            <button
              type="button"
              disabled={count === 0 || markAll.isPending}
              onClick={() => markAll.mutate()}
              className="flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline disabled:cursor-default disabled:text-subtle disabled:no-underline"
            >
              <CheckCheck size={15} />
              Бүгдийг уншсан
            </button>
          </div>

          <div className="max-h-[min(440px,calc(100vh-160px))] overflow-y-auto">
            {recent.error ? (
              <p className="px-4 py-6 text-center text-sm text-danger">{errorMessage(recent.error)}</p>
            ) : !recent.data ? (
              <div className="flex flex-col gap-3 p-4">
                {Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="flex flex-1 flex-col gap-1.5">
                      <Skeleton className="h-3.5 w-1/2" />
                      <Skeleton className="h-3 w-4/5" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recent.data.items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <BellOff size={28} className="text-subtle" />
                <p className="text-sm text-muted">Мэдэгдэл алга</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recent.data.items.map((n) => (
                  <li key={n.id}>
                    <DropdownItem notification={n} onOpen={() => openItem(n)} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="border-t border-border px-4 py-3 text-center text-sm font-semibold text-primary hover:bg-surface-2"
          >
            Бүх мэдэгдлийг харах
          </Link>
        </div>
      )}
    </div>
  );
}

function DropdownItem({ notification: n, onOpen }: { notification: Notification; onOpen: () => void }) {
  const style = typeStyle(n);
  const Icon = style.icon;
  const unread = !n.readAt;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex w-full gap-3 px-4 py-3 text-left transition-colors ${
        unread ? 'bg-primary-50 hover:bg-primary-100/40' : 'hover:bg-surface-2'
      }`}
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.tone}`}>
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-text">{n.title}</span>
        {n.body && <span className="mt-0.5 line-clamp-2 block break-words text-[13px] text-text-2">{n.body}</span>}
        <span className="mt-1 block text-xs text-subtle">{formatRelative(n.createdAt)}</span>
      </span>
      {unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Уншаагүй" />}
    </button>
  );
}
