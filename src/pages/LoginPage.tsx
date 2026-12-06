import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { redirectTarget } from '@/auth/redirect';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage, fieldErrors } from '@/lib/errors';

/** 07 Нэвтрэх — 🔓 `POST /auth/login`. Нууц үг сэргээх endpoint байхгүй тул холбоос алга. */
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (!email.trim()) local.email = 'Имэйлээ оруулна уу.';
    if (!password) local.password = 'Нууц үгээ оруулна уу.';
    setErrors(local);
    setFormError('');
    if (Object.keys(local).length) return;

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      if (!user.emailVerifiedAt) {
        // Backend шинэ код илгээсэн (сүүлийн минутад илгээгээгүй бол).
        navigate('/verify-email', { replace: true, state: location.state });
        return;
      }
      toast.success(`Тавтай морил, ${user.fullName}!`);
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      const fe = fieldErrors(err);
      setErrors(fe);
      if (!Object.keys(fe).length) setFormError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-[32px] font-bold leading-tight tracking-display text-text">Тавтай морил</h1>
      <p className="text-[15px] text-muted">Бүртгэлтэй имэйл хаягаараа нэвтэрнэ үү</p>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
        <Input
          label="Имэйл"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="name@example.com"
        />
        <Input
          label="Нууц үг"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        {formError && (
          <div role="alert" className="flex items-center gap-2.5 rounded-md bg-danger-50 px-3.5 py-3 text-[13px] text-danger">
            <AlertCircle size={16} className="shrink-0" />
            {formError}
          </div>
        )}
        <Button type="submit" fullWidth loading={submitting}>
          Нэвтрэх
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        Бүртгэлгүй юу?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-primary hover:text-primary-hover">
          Бүртгэл үүсгэх
        </Link>
      </p>
    </AuthLayout>
  );
}
