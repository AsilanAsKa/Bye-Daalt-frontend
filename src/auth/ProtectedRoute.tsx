import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '@/components/ui/PageLoader';
import { useAuth } from './useAuth';
import { redirectTarget } from './redirect';

/** Token шаардлагатай хуудсууд. Нэвтрээгүй бол `/login` руу, буцах хаягтай нь. */
export function ProtectedRoute() {
  const { user, pendingUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader text="Хэрэглэгчийн мэдээллийг ачаалж байна…" />;
  if (pendingUser) return <Navigate to="/verify-email" replace state={{ from: location }} />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Нэвтрэх, бүртгүүлэх хуудас: аль хэдийн нэвтэрсэн бол буцаана. */
export function GuestRoute() {
  const { user, pendingUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (user) return <Navigate to={redirectTarget(location.state)} replace />;
  if (pendingUser) return <Navigate to="/verify-email" replace state={location.state} />;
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

/** `/verify-email`: зөвхөн баталгаажаагүй хэрэглэгч. Баталгаажсан бол үргэлжлүүлнэ, нэвтрээгүй бол `/login`. */
export function PendingRoute() {
  const { user, pendingUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (user) return <Navigate to={redirectTarget(location.state)} replace />;
  if (!pendingUser) return <Navigate to="/login" replace />;
  return <Outlet />;
}
