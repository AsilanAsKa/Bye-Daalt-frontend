import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/client';

/** 4xx нь дахин оролдоход засагдахгүй; сүлжээ / 5xx (сервер асаж байх үе) бол дахин оролдоно. */
function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 3;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: shouldRetry,
      retryDelay: (attempt) => Math.min(2000 * 2 ** attempt, 15_000),
    },
    mutations: {
      retry: false,
    },
  },
});
