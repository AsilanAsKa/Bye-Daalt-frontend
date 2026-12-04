import { useQuery } from '@tanstack/react-query';
import { getConversations } from '@/api/conversations';
import { getUnreadNotificationCount } from '@/api/notifications';
import { qk } from '@/api/queryKeys';
import { useAuth } from '@/auth/useAuth';

/** Хонхны тоо — `GET /notifications/unread-count`. Socket `notification:new` дээр шинэчлэгдэнэ. */
export function useUnreadNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: qk.unreadCount,
    queryFn: getUnreadNotificationCount,
    enabled: !!user,
    staleTime: 60_000,
  }).data ?? 0;
}

/** Уншаагүй мессежтэй чатын тоо — `GET /conversations`-оос тооцно. */
export function useUnreadChats() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: qk.conversations,
    queryFn: getConversations,
    enabled: !!user,
    staleTime: 60_000,
  });
  return data?.filter((c) => c.unreadCount > 0).length ?? 0;
}
