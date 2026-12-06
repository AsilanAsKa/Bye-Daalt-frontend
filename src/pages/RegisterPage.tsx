import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { redirectTarget } from '@/auth/redirect';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/toast-context';
import { passwordError } from '@/lib/password';
import { errorMessage, fieldErrors, isApiError } from '@/lib/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{8,15}$/;

/**
 * 08 Бүртгэл үүсгэх — 🔓 `POST /auth/register` `{ email, password, fullName, phone? }`.
 * Овог, нэр тусдаа талбаргүй (нэг `fullName`). Хэрэглэгчийн төрөл сонгохгүй.
 */
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    const name = form.fullName.trim();
    if (name.length < 2) e.fullName = 'Овог нэрээ оруулна уу (2-оос дээш тэмдэгт).';
    else if (name.length > 100) e.fullName = 'Хамгийн ихдээ 100 тэмдэгт.';
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Имэйл хаяг буруу байна';
    if (form.phone && !PHONE_RE.test(form.phone.trim())) e.phone = 'Утасны дугаар 8–15 цифр байна.';
    const pwError = passwordError(form.password);
    if (pwError) e.password = pwError;
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    const local = validate();
    setErrors(local);
    setFormError('');
    if (Object.keys(local).length) return;

    setSubmitting(true);
    try {
      const user = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
      });
      if (!user.emailVerifiedAt) {
        toast.success('Бүртгэл үүслээ. Имэйл рүү тань баталгаажуулах код илгээлээ.');
        navigate('/verify-email', { replace: true, state: location.state });
        return;
      }
      toast.success(`Бүртгэл үүслээ. Тавтай морил, ${user.fullName}!`);
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      if (isApiError(err, 'CONFLICT')) {
        setErrors({ email: errorMessage(err) });
        return;
      }
      const fe = fieldErrors(err);
      setErrors(fe);
      if (!Object.keys(fe).length) setFormError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const strength = passwordStrength(form.password);

  return (
    <AuthLayout>
      <h1 className="text-[32px] font-bold leading-tight tracking-display text-text">Бүртгэл үүсгэх</h1>
      <p className="text-[15px] text-muted">Хэдхэн секундэд — төлбөргүй</p>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
        <Input label="Овог нэр" autoComplete="name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} placeholder="Б. Батхүлэг" />
        <Input label="Имэйл" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="name@example.com" />
        <Input
          label="Утас (заавал биш, 8–15 цифр)"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={set('phone')}
          error={errors.phone}
          placeholder="99112233"
        />
        <div className="flex flex-col gap-2.5">
          <Input
            label="Нууц үг (8+ тэмдэгт, үсэг ба тоо)"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
          />
          {form.password && (
            <div>
              <div className="flex gap-1.5" aria-hidden>
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i <= strength.score ? strength.bar : 'bg-surface-2'}`} />
                ))}
              </div>
              <p className={`mt-1.5 text-xs ${strength.text}`}>Нууц үгийн хүч: {strength.label}</p>
            </div>
          )}
        </div>
        <Checkbox checked={agree} onChange={setAgree} label="Үйлчилгээний нөхцөлийг зөвшөөрч байна" />
        {formError && (
          <div role="alert" className="flex items-center gap-2.5 rounded-md bg-danger-50 px-3.5 py-3 text-[13px] text-danger">
            <AlertCircle size={16} className="shrink-0" />
            {formError}
          </div>
        )}
        <Button type="submit" fullWidth loading={submitting} disabled={!agree}>
          Бүртгүүлэх
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        Бүртгэлтэй юу?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-primary hover:text-primary-hover">
          Нэвтрэх
        </Link>
      </p>
    </AuthLayout>
  );
}

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length < 8) score = Math.min(score, 1);
  if (score <= 1) return { score: 1, label: 'Сул', bar: 'bg-danger', text: 'text-danger' };
  if (score === 2) return { score: 2, label: 'Дунд', bar: 'bg-warning', text: 'text-warning' };
  if (score === 3) return { score: 3, label: 'Хүчтэй', bar: 'bg-success', text: 'text-success' };
  return { score: 4, label: 'Маш хүчтэй', bar: 'bg-success', text: 'text-success' };
}
