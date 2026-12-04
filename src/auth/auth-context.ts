import { createContext } from 'react';

/** Header-т хэрэгтэй хэрэглэгчийн хэсэг. 2-р алхамд `src/api/types.ts`-ийн User төрлөөр солигдоно. */
export interface SessionUser {
  id: number;
  fullName: string;
  email: string;
  avatarUrl: string | null;
}

export interface AuthState {
  user: SessionUser | null;
  /** Апп эхлэхэд `GET /users/me` дуусаагүй байгаа эсэх. */
  loading: boolean;
  logout: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);
