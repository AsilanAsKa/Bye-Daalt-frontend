import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, MailCheck } from 'lucide-react';
import { getVerification, resendCode, verifyEmail } from '@/api/auth';
import { redirectTarget } from '@/auth/redirect';
import { useAuth } from '@/auth/useAuth';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/errors';

const LENGTH = 6;

/**
 * Имэйл баталгаажуулах — бүртгүүлсний (эсвэл баталгаажаагүй нэвтэрсний) дараа.
 * `GET /auth/verification`, `POST /auth/verify-email`, `POST /auth/resend-code`.
 */
export default function VerifyEmailPage() {
  const { pendingUser, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [digits, setDigits] = useState<string[]>(() => Array(LENGTH).fill(''));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  // Дахин илгээх хүртэлх хугацаа: шинэ код илгээсэн мөч, эс бөгөөс серверийн хэлсэн хугацаа.
  const [resentAt, setResentAt] = useState<{ at: number; seconds: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const status = useQuery({ queryKey: ['auth', 'verification'], queryFn: getVerification, staleTime: Infinity });

  const base = resentAt ?? (status.data ? { at: status.dataUpdatedAt, seconds: status.data.resendInSeconds } : null);
  const cooldown = base ? Math.max(0, Math.ceil((base.at + base.seconds * 1000 - now) / 1000)) : 0;
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(t);
  }, [cooldown, now]);

  useEffect(() => inputs.current[0]?.focus(), []);

  const email = status.data?.email ?? pendingUser?.email ?? '';
  const code = digits.join('');

  const submit = async (value = code) => {
    if (value.length !== LENGTH) {
      setError('6 оронтой кодоо бүрэн оруулна уу.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const user = await verifyEmail(value);
      setUser(user);
      toast.success(`Имэйл баталгаажлаа. Тавтай морил, ${user.fullName}!`);
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setDigits(Array(LENGTH).fill(''));
      inputs.current[0]?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit();
  };

  const fill = (start: number, text: string) => {
    const clean = text.replace(/\D/g, '').slice(0, LENGTH - start);
    if (!clean) return;
    const next = [...digits];
    clean.split('').forEach((d, i) => (next[start + i] = d));
    setDigits(next);
    setError('');
    const last = Math.min(start + clean.length, LENGTH - 1);
    inputs.current[last]?.focus();
    // Бүх орон бөглөгдмөгц автоматаар шалгана.
    if (next.every(Boolean)) void submit(next.join(''));
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      const next = [...digits];
      next[i - 1] = '';
      setDigits(next);
      inputs.current[i - 1]?.focus();
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && i > 0) inputs.current[i - 1]?.focus();
    else if (e.key === 'ArrowRight' && i < LENGTH - 1) inputs.current[i + 1]?.focus();
  };

  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fill(i, e.clipboardData.getData('text'));
  };

  const resend = async () => {
    setResending(true);
    setError('');
    try {
      const res = await resendCode();
      setResentAt({ at: Date.now(), seconds: res.resendInSeconds });
      setNow(Date.now());
      setDigits(Array(LENGTH).fill(''));
      inputs.current[0]?.focus();
      toast.success(`${res.email} хаяг руу шинэ код илгээлээ.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const switchAccount = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <AuthLayout>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary">
        <MailCheck size={24} />
      </span>
      <h1 className="text-[32px] font-bold leading-tight tracking-display text-text">Имэйлээ баталгаажуулна уу</h1>
      <p className="text-[15px] text-muted">
        {email ? (
          <>
            <span className="font-semibold text-text">{email}</span> хаяг руу 6 оронтой код илгээлээ. Код 10 минутын турш хүчинтэй.
          </>
        ) : (
          'Имэйл рүү тань 6 оронтой код илгээлээ.'
        )}
      </p>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
        <div className="flex justify-between gap-2" role="group" aria-label="Баталгаажуулах код">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={LENGTH}
              aria-label={`${i + 1}-р орон`}
              disabled={submitting}
              onChange={(e) => {
                const v = e.target.value;
                if (!v) {
                  const next = [...digits];
                  next[i] = '';
                  setDigits(next);
                } else fill(i, v.length === 2 && d ? v.replace(d, '') || d : v);
              }}
              onKeyDown={(e) => onKeyDown(i, e)}
              onPaste={(e) => onPaste(i, e)}
              onFocus={(e) => e.target.select()}
              className={`h-14 w-full min-w-0 rounded-md border bg-surface text-center text-2xl font-bold text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary-100 ${
                error ? 'border-danger' : 'border-border-strong'
              }`}
            />
          ))}
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2.5 rounded-md bg-danger-50 px-3.5 py-3 text-[13px] text-danger">
            <AlertCircle size={16} className="shrink-0" />
            {error}
          </div>
        )}

        <Button type="submit" fullWidth loading={submitting} disabled={code.length !== LENGTH}>
          Баталгаажуулах
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        Код ирээгүй юу? Spam хавтсаа шалгана уу.{' '}
        {cooldown > 0 ? (
          <span className="whitespace-nowrap text-subtle">{cooldown} секундын дараа дахин илгээнэ</span>
        ) : (
          <button
            type="button"
            onClick={() => void resend()}
            disabled={resending}
            className="font-semibold text-primary hover:text-primary-hover disabled:opacity-50"
          >
            Код дахин илгээх
          </button>
        )}
      </p>
      <button type="button" onClick={switchAccount} className="text-center text-sm text-muted hover:text-text">
        Өөр бүртгэлээр нэвтрэх
      </button>
    </AuthLayout>
  );
}
