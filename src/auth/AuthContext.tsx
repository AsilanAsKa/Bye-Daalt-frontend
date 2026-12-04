import { useMemo, useState, type ReactNode } from 'react';
import { AuthContext, type AuthState, type SessionUser } from './auth-context';

/**
 * 1-р алхамын түр хувилбар: нэвтрэлт хараахан холбогдоогүй.
 * 2-р алхамд token-ийг localStorage-оос уншиж `GET /users/me` дуудах логикоор солигдоно.
 *
 * Dev горимд `?demoUser` query нэмбэл header-ийн нэвтэрсэн төлөвийг харж болно.
 */
const demoUser: SessionUser | null =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('demoUser')
    ? { id: 0, fullName: 'Батхүлэг', email: 'demo@example.com', avatarUrl: null }
    : null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(demoUser);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading: false,
      logout: () => {
        localStorage.removeItem('token');
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
