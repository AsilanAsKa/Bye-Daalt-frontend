// FRONTEND.md 3-р хэсгийн `api<T>()`, `ApiError` дээр суурилсан.
// Нэмэлт:
// - cold start: хүсэлт бүрийг `trackRequest`-ээр ажиглаж «Сервер асаж байна…» харуулна;
// - JSON биш хариу (Render асаж байх үеийн 502 HTML) болон сүлжээний алдааг ApiError болгоно;
// - 401 ирвэл token-ийг устгаж, AuthProvider-ийн бүртгэсэн handler-ийг дуудна (→ /login).
import { markServerUp, trackRequest } from '@/lib/serverStatus';

const API = import.meta.env.VITE_API_URL;
export const TOKEN_KEY = 'token';

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
export interface ApiOk<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: PageMeta;
}

/** Backend-ийн `error` код. `NETWORK_ERROR` нь зөвхөн frontend дээр (хариу ирээгүй). */
export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR';

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiFail {
  success: false;
  statusCode: number;
  error: ApiErrorCode;
  message: string;
  errors?: FieldError[];
}

export class ApiError extends Error {
  constructor(public body: ApiFail) {
    super(body.message);
    this.name = 'ApiError';
  }
  get status() {
    return this.body.statusCode;
  }
  get code() {
    return this.body.error;
  }
}

/** Хуудаслалттай жагсаалт. */
export interface Paged<T> {
  items: T[];
  meta: PageMeta;
}

// ------------------------------------------------------------------ token

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

let onUnauthorized: (() => void) | null = null;

/** AuthProvider бүртгэнэ: token хүчингүй болсон үед дуудагдана. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

// ------------------------------------------------------------------ request

export async function api<T>(path: string, options: RequestInit = {}): Promise<ApiOk<T>> {
  const token = getToken();
  const isForm = options.body instanceof FormData;

  let res: Response;
  try {
    res = await trackRequest(
      fetch(API + path, {
        ...options,
        headers: {
          ...(isForm ? {} : { 'Content-Type': 'application/json' }), // multipart boundary-г browser тавина
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...options.headers,
        },
      }),
    );
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new ApiError({
      success: false,
      statusCode: 0,
      error: 'NETWORK_ERROR',
      message: 'Network request failed',
    });
  }

  let body: ApiOk<T> | ApiFail;
  try {
    body = (await res.json()) as ApiOk<T> | ApiFail;
  } catch {
    // JSON биш хариу: Render асаж байх эсвэл proxy-ийн алдааны хуудас.
    throw new ApiError({
      success: false,
      statusCode: res.status,
      error: res.status >= 500 ? 'SERVICE_UNAVAILABLE' : 'BAD_REQUEST',
      message: `Unexpected response (${res.status})`,
    });
  }
  markServerUp();

  if (!body.success) {
    // Token илгээсэн хүсэлт 401 авбал token хугацаа дууссан → гарна.
    // (Нэвтрэх үеийн буруу нууц үгийн 401 энд хамаарахгүй: тэр үед token байхгүй.)
    if (body.statusCode === 401 && token) {
      setToken(null);
      onUnauthorized?.();
    }
    throw new ApiError(body);
  }
  return body;
}

/** `data`-г л буцаана. */
export async function apiData<T>(path: string, options?: RequestInit): Promise<T> {
  return (await api<T>(path, options)).data;
}

/** Хуудаслалттай endpoint: `{ items, meta }`. */
export async function apiPage<T>(path: string, options?: RequestInit): Promise<Paged<T>> {
  const res = await api<T[]>(path, options);
  const items = res.data;
  return {
    items,
    meta: res.meta ?? { total: items.length, page: 1, limit: items.length, totalPages: 1 },
  };
}

export function json(body: unknown): RequestInit['body'] {
  return JSON.stringify(body);
}

type QueryValue = string | number | boolean | null | undefined | (string | number)[];

/**
 * Query string үүсгэнэ. Хоосон утгыг алгасаж, массивыг `1,3` хэлбэрээр нэгтгэнэ
 * (backend `districtIds=1,3` гэж хүлээж авдаг).
 */
export function qs(params: object = {}): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [string, QueryValue][]) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      if (value.length) sp.set(key, value.join(','));
      continue;
    }
    sp.set(key, String(value));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}
