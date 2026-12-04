import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { getToken } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { Notification, SocketEvents } from '@/api/types';
import { useAuth } from '@/auth/useAuth';
import { useToast } from '@/components/ui/toast-context';
import { appendMessage, bumpConversation, clearSeen, isViewing, setSeen } from './chatCache';

const WS_URL = import.meta.env.VITE_WS_URL as string;

/**
 * socket.io холболт (`FRONTEND.md` 6-р хэсэг). Нэвтэрсэн үед холбогдож, гарах
 * эсвэл өөр хэрэглэгч болоход салгана. Socket зөвхөн хүлээж авна — бичих бүх үйлдэл REST-ээр.
 *
 * - `message:new` → нээлттэй чатад нэмж (id-аар давхардлаас шүүнэ), жагсаалтыг шинэчилнэ;
 * - `conversation:read` → «Харсан» тэмдэг;
 * - `notification:new` → хонхны тоо +1, жагсаалт, холбогдох өгөгдлийг дахин татна, toast.
 */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const { pathname } = useLocation();
  const pathRef = useRef(pathname);
  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  const toastRef = useRef(toast);
  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  const userId = user?.id;
  useEffect(() => {
    const token = getToken();
    if (!userId || !token || !WS_URL) return;

    const socket: Socket<SocketEvents> = io(WS_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    const seenNotifications = new Set<number>();
    let connectedBefore = false;

    socket.on('connect', () => {
      // Салсан хооронд алдсан үйл явдлыг нөхөж татна.
      if (connectedBefore) {
        void qc.invalidateQueries({ queryKey: qk.conversations });
        void qc.invalidateQueries({ queryKey: qk.notifications });
      }
      connectedBefore = true;
    });

    socket.on('message:new', ({ conversationId, message }) => {
      const id = Number(conversationId);
      const msg = { ...message, id: Number(message.id), conversationId: id, senderId: Number(message.senderId) };
      appendMessage(qc, id, msg);
      const mine = msg.senderId === userId;
      if (!bumpConversation(qc, id, msg, !mine && !isViewing(id))) {
        void qc.invalidateQueries({ queryKey: qk.conversations, exact: true });
      }
    });

    socket.on('conversation:read', ({ conversationId, readAt }) => {
      setSeen(Number(conversationId), readAt);
    });

    socket.on('notification:new', (n: Notification) => {
      if (seenNotifications.has(n.id)) return;
      seenNotifications.add(n.id);
      qc.setQueryData<number>(qk.unreadCount, (c) => (c ?? 0) + 1);
      void qc.invalidateQueries({ queryKey: qk.notifications, predicate: (q) => q.queryKey[1] !== 'unread-count' });

      const data = n.data ?? {};
      if (data.requestId) {
        void qc.invalidateQueries({ queryKey: qk.rentalRequests });
        void qc.invalidateQueries({ queryKey: qk.myStats });
        if (n.type === 'RENTAL_REQUEST_APPROVED') void qc.invalidateQueries({ queryKey: qk.listings });
      }
      if (n.type === 'NEW_REVIEW') void qc.invalidateQueries({ queryKey: ['users'] });

      // Тухайн чатыг харж байгаа бол мессежийн toast хэрэггүй.
      const viewingChat = data.conversationId && pathRef.current === `/chat/${data.conversationId}`;
      if (!viewingChat) toastRef.current.info(n.body ? `${n.title} — ${n.body}` : n.title);
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      clearSeen();
    };
  }, [userId, qc]);

  return <>{children}</>;
}
