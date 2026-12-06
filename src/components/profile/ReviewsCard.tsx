import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { MessageSquareText } from 'lucide-react';
import { qk } from '@/api/queryKeys';
import { getUserReviews } from '@/api/users';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { Stars } from '@/components/ui/Stars';
import { formatRelative } from '@/lib/format';

/** Хэрэглэгчийн авсан үнэлгээ — `GET /users/:id/reviews` (админ нуусныг backend хасна). */
export function ReviewsCard({ userId, title }: { userId: number; title: string }) {
  const [page, setPage] = useState(1);
  const { data, isPending } = useQuery({
    queryKey: [...qk.userReviews(userId), page],
    queryFn: () => getUserReviews(userId, page, 5),
    placeholderData: keepPreviousData,
  });

  return (
    <section id="reviews" className="rounded-xl border border-border bg-surface p-6">
      <h2 className="text-lg font-bold text-text">{title}</h2>
      {isPending ? (
        <div className="mt-4 flex flex-col gap-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : !data || data.items.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="Үнэлгээ алга" description="Түрээс зөвшөөрөгдсөний дараа хоёр тал бие биенээ үнэлнэ." />
      ) : (
        <>
          <ul className="mt-2 divide-y divide-border">
            {data.items.map((r) => (
              <li key={r.id} className="flex gap-3 py-4">
                <Avatar name={r.author.fullName} url={r.author.avatarUrl} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-semibold text-text">{r.author.fullName}</span>
                    <Stars value={r.rating} size={13} />
                    <span className="text-xs text-subtle">{formatRelative(r.createdAt)}</span>
                  </p>
                  {r.comment && <p className="mt-1 break-words text-sm text-text-2">{r.comment}</p>}
                </div>
              </li>
            ))}
          </ul>
          {data.meta.totalPages > 1 && <Pagination className="mt-4" page={page} totalPages={data.meta.totalPages} onChange={setPage} />}
        </>
      )}
    </section>
  );
}
