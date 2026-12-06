import { createContext } from 'react';
import type { LoginInput, RegisterInput, User } from '@/api/types';

export interface AuthState {
  /** Нэвтэрсэн, имэйлээ баталгаажуулсан хэрэглэгч (`GET /users/me`). */
  user: User | null;
  /**
   * Нэвтэрсэн боловч имэйлээ баталгаажуулаагүй хэрэглэгч. Энэ үед `user` нь null
   * (backend бусад API-г 403 болгодог) — зөвхөн `/verify-email` хуудас ашиглана.
   */
  pendingUser: User | null;
  /** Token байгаа ч `GET /users/me` хараахан дуусаагүй (cold start үед ~1 минут болж магадгүй). */
  loading: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
  /** Профайл засах, avatar солих зэргийн дараа cache-ийг шинэчилнэ. */
  setUser: (user: User) => void;
}

export const AuthContext = createContext<AuthState | null>(null);
