import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '@/api/notifications';
import { qk } from '@/api/queryKeys';
import type { Notification } from '@/api/types';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/errors';

/** Мэдэгдлийн жагсаалт болон хонхны тоог дахин татна. */
export const refreshNotifications = (qc: ReturnType<typeof useQueryClient>) => qc.invalidateQueries({ queryKey: qk.notifications });

/** `POST /notifications/:id/read`, `POST /notifications/read-all`. */
export function useNotificationActions() {
  const qc = useQueryClient();
  const toast = useToast();

  const markOne = useMutation({
    mutationFn: (n: Notification) => markNotificationRead(n.id),
    onMutate: (n) => {
      // Хонхны тоог тэр даруй бууруулна; амжилтгүй бол дахин татахад засагдана.
      if (!n.readAt) qc.setQueryData<number>(qk.unreadCount, (c) => Math.max(0, (c ?? 1) - 1));
    },
    onSettled: () => refreshNotifications(qc),
  });

  const markAll = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: ({ updated }) => {
      qc.setQueryData(qk.unreadCount, 0);
      if (updated) toast.success(`${updated} мэдэгдлийг уншсан болголоо`);
    },
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: () => refreshNotifications(qc),
  });

  return { markOne, markAll };
}

/**
 * Чатыг уншихад тухайн чатын «Шинэ мессеж» мэдэгдлийг ч уншсан болгоно —
 * backend `POST /conversations/:id/read` үед үүнийг өөрөө хийдэггүй (frontend-ийн түр шийдэл).
 */
export async function markChatNotificationsRead(qc: ReturnType<typeof useQueryClient>, conversationId: number) {
  const count = qc.getQueryData<number>(qk.unreadCount);
  if (count === 0) return;
  const page = await getNotifications({ unreadOnly: true, limit: 50 });
  const matches = page.items.filter((n) => n.type === 'NEW_MESSAGE' && Number(n.data?.conversationId) === conversationId);
  if (matches.length === 0) return;
  await Promise.all(matches.map((n) => markNotificationRead(n.id)));
  await refreshNotifications(qc);
}
