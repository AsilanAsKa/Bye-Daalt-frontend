import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, MessageSquareText, Upload } from 'lucide-react';
import { qk } from '@/api/queryKeys';
import type { UpdateProfileInput, User } from '@/api/types';
import { changePassword, getMyStats, getUserReviews, updateMe, uploadAvatar } from '@/api/users';
import { useAuth } from '@/auth/useAuth';
import { SideNav } from '@/components/dashboard/SideNav';
import { ACCEPT, MAX_BYTES } from '@/components/listing-form/photoFiles';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Textarea } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { Stars } from '@/components/ui/Stars';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage, fieldErrors } from '@/lib/errors';
import { formatNumber, formatRelative } from '@/lib/format';

const PHONE_RE = /^\+?[0-9]{8,15}$/;

/**
 * 13 Профайл — `GET/PATCH /users/me`, `PATCH /users/me/password`, `POST /users/me/avatar` (multipart `file`).
 * Үнэлгээ: `GET /users/me/stats` (дундаж), `GET /users/:id/reviews` (жагсаалт).
 */
export default function ProfilePage() {
  const { user } = useAuth();
  const stats = useQuery({ queryKey: qk.myStats, queryFn: getMyStats, staleTime: 30_000 });
  if (!user) return null;

  return (
    <div className="mx-auto flex w-full max-w-frame flex-col lg:flex-row">
      <SideNav stats={stats.data} />
      <div className="min-w-0 flex-1 px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        <h1 className="text-[30px] font-bold tracking-display text-text">Профайл</h1>
        <p className="mt-1 text-[15px] text-muted">Таны нэр, утас бусад хэрэглэгчдэд харагдана</p>

        <div className="mt-6 flex flex-col gap-6">
          <ProfileCard user={user} rating={stats.data?.rating} />
          <div className="grid items-start gap-6 xl:grid-cols-2">
            {/* key: хадгалсны дараа шинэ утгаар эхэлнэ */}
            <PersonalForm key={user.updatedAt} user={user} />
            <PasswordForm />
          </div>
          <ReviewsCard userId={user.id} />
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ толгой

function ProfileCard({ user, rating }: { user: User; rating?: { average: number | null; count: number } }) {
  const { setUser } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (u) => {
      setUser(u);
      void qc.invalidateQueries({ queryKey: qk.user(u.id) });
      toast.success('Профайлын зураг шинэчлэгдлээ');
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ACCEPT.includes(file.type)) return toast.error('Зөвхөн JPEG, PNG, WebP зураг оруулна.');
    if (file.size > MAX_BYTES) return toast.error('Зураг 5 MB-аас том байна.');
    upload.mutate(file);
  };

  return (
    <section className="flex flex-wrap items-center gap-5 rounded-xl border border-border bg-surface p-6">
      <Avatar name={user.fullName} url={user.avatarUrl} size={80} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[22px] font-bold tracking-snug text-text">{user.fullName}</p>
        <p className="truncate text-sm text-muted">
          {user.email} · {new Date(user.createdAt).getFullYear()} оноос
        </p>
        <div className="mt-1 flex items-center gap-2 text-[13px] text-muted">
          {rating === undefined ? (
            <Skeleton className="h-4 w-32" />
          ) : rating.count > 0 && rating.average !== null ? (
            <>
              <Stars value={rating.average} size={15} />
              {formatNumber(rating.average, 1)} · {rating.count} үнэлгээ
            </>
          ) : (
            'Үнэлгээ аваагүй'
          )}
        </div>
      </div>
      <input ref={fileRef} type="file" accept={ACCEPT.join(',')} className="hidden" onChange={onFile} />
      <Button variant="secondary" size="sm" icon={Upload} loading={upload.isPending} onClick={() => fileRef.current?.click()}>
        Зураг солих
      </Button>
    </section>
  );
}

// ------------------------------------------------------------------ хувийн мэдээлэл

function PersonalForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const initial = { fullName: user.fullName, phone: user.phone ?? '', bio: user.bio ?? '' };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  // Зөвхөн өөрчлөгдсөн талбарыг илгээнэ. Утсыг хоосолбол null (backend `IsOptional` → устгана).
  const changes: UpdateProfileInput = {};
  if (form.fullName.trim() !== initial.fullName) changes.fullName = form.fullName.trim();
  if (form.phone.trim() !== initial.phone) changes.phone = form.phone.trim() || null;
  if (form.bio.trim() !== initial.bio) changes.bio = form.bio.trim();
  const dirty = Object.keys(changes).length > 0;

  const save = useMutation({
    mutationFn: () => updateMe(changes),
    onSuccess: (u) => {
      setUser(u);
      void qc.invalidateQueries({ queryKey: qk.user(u.id) });
      toast.success('Мэдээлэл хадгалагдлаа');
    },
    onError: (err) => {
      const fe = fieldErrors(err);
      if (Object.keys(fe).length) setErrors(fe);
      else toast.error(errorMessage(err));
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    const name = form.fullName.trim();
    if (name.length < 2 || name.length > 100) er.fullName = 'Нэр 2–100 тэмдэгт байна.';
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) er.phone = 'Утасны дугаар 8–15 цифр байна.';
    if (form.bio.length > 500) er.bio = 'Танилцуулга 500 тэмдэгтээс хэтрэхгүй.';
    setErrors(er);
    if (Object.values(er).some(Boolean) || !dirty) return;
    save.mutate();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6">
      <h2 className="text-lg font-bold text-text">Хувийн мэдээлэл</h2>
      <Input label="Овог нэр" autoComplete="name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} maxLength={100} />
      <Input label="Утас" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="99112233" />
      <Textarea
        label="Танилцуулга (500 тэмдэгт)"
        rows={3}
        value={form.bio}
        onChange={set('bio')}
        error={errors.bio}
        hint={`${form.bio.length} / 500`}
        placeholder="Өөрийгөө товч танилцуулна уу"
      />
      <div className="flex justify-end gap-3">
        {dirty && (
          <Button variant="ghost" size="sm" onClick={() => (setForm(initial), setErrors({}))} disabled={save.isPending}>
            Болих
          </Button>
        )}
        <Button type="submit" size="sm" loading={save.isPending} disabled={!dirty}>
          Хадгалах
        </Button>
      </div>
    </form>
  );
}

// ------------------------------------------------------------------ нууц үг

function PasswordForm() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  const save = useMutation({
    mutationFn: () => changePassword(form),
    onSuccess: () => {
      setForm({ currentPassword: '', newPassword: '' });
      toast.success('Нууц үг солигдлоо');
    },
    onError: (err) => {
      const fe = fieldErrors(err);
      if (Object.keys(fe).length) setErrors(fe);
      else setErrors({ currentPassword: errorMessage(err) });
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.currentPassword) er.currentPassword = 'Одоогийн нууц үгээ оруулна уу.';
    if (form.newPassword.length < 8 || form.newPassword.length > 72) er.newPassword = 'Шинэ нууц үг 8–72 тэмдэгт байна.';
    else if (form.newPassword === form.currentPassword) er.newPassword = 'Шинэ нууц үг өмнөхөөсөө өөр байх ёстой.';
    setErrors(er);
    if (Object.keys(er).length) return;
    save.mutate();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6">
      <h2 className="text-lg font-bold text-text">Нууц үг солих</h2>
      <Input
        label="Одоогийн нууц үг"
        type="password"
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={set('currentPassword')}
        error={errors.currentPassword}
      />
      <Input
        label="Шинэ нууц үг (8–72)"
        type="password"
        autoComplete="new-password"
        value={form.newPassword}
        onChange={set('newPassword')}
        error={errors.newPassword}
        maxLength={72}
      />
      <div className="flex justify-end">
        <Button type="submit" variant="secondary" size="sm" icon={KeyRound} loading={save.isPending}>
          Нууц үг солих
        </Button>
      </div>
    </form>
  );
}

// ------------------------------------------------------------------ авсан үнэлгээ

function ReviewsCard({ userId }: { userId: number }) {
  const [page, setPage] = useState(1);
  const { data, isPending } = useQuery({
    queryKey: [...qk.userReviews(userId), page],
    queryFn: () => getUserReviews(userId, page, 5),
    placeholderData: keepPreviousData,
  });

  return (
    <section id="reviews" className="rounded-xl border border-border bg-surface p-6">
      <h2 className="text-lg font-bold text-text">Надад өгсөн үнэлгээ</h2>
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
