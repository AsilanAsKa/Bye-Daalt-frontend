import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '@/components/ui/PageLoader';
import { useAuth } from './useAuth';
import { redirectTarget } from './redirect';

/** Token шаардлагатай хуудсууд. Нэвтрээгүй бол `/login` руу, буцах хаягтай нь. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader text="Хэрэглэгчийн мэдээллийг ачаалж байна…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Нэвтрэх, бүртгүүлэх хуудас: аль хэдийн нэвтэрсэн бол буцаана. */
export function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (user) return <Navigate to={redirectTarget(location.state)} replace />;
  return <Outlet />;
}

/** Зөвхөн ADMIN эрхтэй хуудас (ФШ-18). Бусад хэрэглэгчийг нүүр хуудас руу буцаана. */
export function AdminRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader text="Хэрэглэгчийн мэдээллийг ачаалж байна…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <Outlet />;
}
