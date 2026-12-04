import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, X } from 'lucide-react';
import { createReview, updateReview } from '@/api/reviews';
import { qk } from '@/api/queryKeys';
import type { RentalRequest, Review } from '@/api/types';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { StarInput } from '@/components/ui/Stars';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage, fieldErrors, isApiError } from '@/lib/errors';

// ------------------------------------------------------------------ татгалзах

/** `POST /rental-requests/:id/reject` `{ reason? }` — шалтгааныг түрээслэгч харна. */
export function RejectModal({
  request,
  onClose,
  onReject,
  pending,
}: {
  request: RentalRequest | null;
  onClose: () => void;
  onReject: (r: RentalRequest, reason?: string) => Promise<boolean>;
  pending: boolean;
}) {
  const [reason, setReason] = useState('');
  if (!request) return null;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await onReject(request, reason.trim() || undefined)) {
      setReason('');
      onClose();
    }
  };
  return (
    <Modal open onClose={onClose} title="Хүсэлтээс татгалзах" width={480} dismissable={!pending}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <p className="text-sm text-text-2">
          <span className="font-semibold text-text">{request.renter.fullName}</span> · «{request.listing.title}»
        </p>
        <Textarea
          label="Шалтгаан (заавал биш)"
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Жишээ нь: тэжээвэр амьтантай хүнд түрээслэхгүй"
          hint="Түрээслэгч энэ шалтгааныг харна."
        />
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Болих
          </Button>
          <Button type="submit" variant="danger" icon={X} loading={pending}>
            Татгалзах
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ 14 үнэлгээ

export interface ReviewTarget {
  request: RentalRequest;
  /** Үнэлж буй хүн (эзэмшигч эсвэл түрээслэгч). */
  name: string;
  avatarUrl?: string | null;
  targetUserId: number;
  /** Засах бол өмнөх үнэлгээ. */
  existing?: Review;
}

/**
 * 14 Үнэлгээ үлдээх — `POST /reviews` `{ rentalRequestId, rating, comment? }`, засах бол `PATCH /reviews/:id`.
 * Зөвхөн APPROVED хүсэлтийн дараа, хоёр тал бие биенээ нэг удаа үнэлнэ. 409 → аль хэдийн үнэлсэн.
 */
export function ReviewModal({ target, onClose }: { target: ReviewTarget | null; onClose: () => void }) {
  if (!target) return null;
  return <ReviewForm key={target.request.id} target={target} onClose={onClose} />;
}

function ReviewForm({ target, onClose }: { target: ReviewTarget; onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const { request, existing } = target;
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [error, setError] = useState<string>();

  const refresh = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: qk.rentalRequest(request.id) }),
      qc.invalidateQueries({ queryKey: qk.userReviews(target.targetUserId) }),
      qc.invalidateQueries({ queryKey: qk.user(target.targetUserId) }),
    ]);

  const mutation = useMutation({
    mutationFn: () => {
      const body = { rating, comment: comment.trim() || undefined };
      return existing ? updateReview(existing.id, body) : createReview({ rentalRequestId: request.id, ...body });
    },
    onSuccess: () => {
      toast.success(existing ? 'Үнэлгээ шинэчлэгдлээ' : 'Үнэлгээ илгээгдлээ. Баярлалаа!');
      void refresh();
      onClose();
    },
    onError: (err) => {
      if (isApiError(err, 'CONFLICT')) {
        toast.error(errorMessage(err));
        void refresh();
        onClose();
        return;
      }
      const fe = fieldErrors(err);
      setError(fe.comment ?? fe.rating ?? errorMessage(err));
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!rating) return setError('Од сонгож үнэлнэ үү.');
    setError(undefined);
    mutation.mutate();
  };

  return (
    <Modal open onClose={onClose} title={<span className="sr-only">Үнэлгээ үлдээх</span>} width={500} dismissable={!mutation.isPending}>
      <form onSubmit={submit} className="-mt-6 flex flex-col items-center gap-5 text-center">
        <Avatar name={target.name} url={target.avatarUrl} size={64} />
        <div>
          <p className="text-[22px] font-bold tracking-snug text-text">{target.name} — хамтран ажиллахад ямар байсан бэ?</p>
          <p className="mt-2 text-[13px] text-muted">{request.listing.title} · зөвшөөрсөн түрээс</p>
        </div>
        <StarInput
          value={rating}
          onChange={(v) => {
            setRating(v);
            setError(undefined);
          }}
        />
        <Textarea
          containerClassName="w-full text-left"
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Сэтгэгдлээ бичнэ үү (заавал биш)"
          error={error}
          hint={existing ? 'Өмнөх үнэлгээгээ засварлаж байна' : 'Нэг түрээсэд нэг удаа үнэлнэ · дараа нь засварлаж болно'}
        />
        <div className="grid w-full grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Болих
          </Button>
          <Button type="submit" icon={Send} loading={mutation.isPending}>
            {existing ? 'Хадгалах' : 'Үнэлгээ илгээх'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
