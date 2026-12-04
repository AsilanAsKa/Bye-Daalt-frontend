import { apiData, apiPage, qs } from './client';
import type { Notification } from './types';

/** `GET /notifications` — хуудаслалттай. */
export const getNotifications = (params: { unreadOnly?: boolean; page?: number; limit?: number } = {}) =>
  apiPage<Notification>(`/notifications${qs({ ...params, unreadOnly: params.unreadOnly || undefined })}`);

/** `GET /notifications/unread-count` — хонхны тоо. */
export const getUnreadNotificationCount = async () =>
  (await apiData<{ count: number }>('/notifications/unread-count')).count;

/** `POST /notifications/:id/read` */
export const markNotificationRead = (id: number) =>
  apiData<Notification>(`/notifications/${id}/read`, { method: 'POST' });

/** `POST /notifications/read-all` */
export const markAllNotificationsRead = () =>
  apiData<{ updated: number }>('/notifications/read-all', { method: 'POST' });
