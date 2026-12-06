import { apiData, json } from './client';
import type { AuthResult, LoginInput, RegisterInput, ResendCodeResult, User, VerificationStatus } from './types';

/** 🔓 `POST /auth/register` */
export const register = (input: RegisterInput) =>
  apiData<AuthResult>('/auth/register', { method: 'POST', body: json(input) });

/** 🔓 `POST /auth/login` */
export const login = (input: LoginInput) =>
  apiData<AuthResult>('/auth/login', { method: 'POST', body: json(input) });

/** `GET /auth/verification` — баталгаажаагүй token-оор ч ажиллана. */
export const getVerification = () => apiData<VerificationStatus>('/auth/verification');

/** `POST /auth/verify-email` `{ code }` — 6 оронтой код; шинэчлэгдсэн хэрэглэгчийг буцаана. */
export const verifyEmail = (code: string) =>
  apiData<User>('/auth/verify-email', { method: 'POST', body: json({ code }) });

/** `POST /auth/resend-code` — минутад нэг удаа. */
export const resendCode = () => apiData<ResendCodeResult>('/auth/resend-code', { method: 'POST' });
