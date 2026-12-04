import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Сүлжээний алдаа (сервер асаж байх үе) дээр л дахин оролдоно.
      // API-ийн 4xx алдааг 2-р алхамд ApiError-оор ялгаж retry хийхгүй болгоно.
      retry: 2,
      retryDelay: (attempt) => Math.min(2000 * 2 ** attempt, 15_000),
    },
  },
});
