import { apiData, json } from './client';
import type { AuthResult, LoginInput, RegisterInput } from './types';

/** 🔓 `POST /auth/register` */
export const register = (input: RegisterInput) =>
  apiData<AuthResult>('/auth/register', { method: 'POST', body: json(input) });

/** 🔓 `POST /auth/login` */
export const login = (input: LoginInput) =>
  apiData<AuthResult>('/auth/login', { method: 'POST', body: json(input) });
