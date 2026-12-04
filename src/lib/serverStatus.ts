import { useSyncExternalStore } from 'react';

/**
 * Backend (Render free plan) 15 минут идэвхгүй бол унтдаг, дараагийн эхний хүсэлт ~1 минут болно.
 * Энэ store хүсэлт удаан үргэлжилж байгааг ажиглаж, «Сервер асаж байна…» гэж харуулахад хэрэглэгдэнэ.
 * Удаан хариу бол алдаа биш.
 */
export type ServerStatus = 'unknown' | 'up' | 'waking' | 'down';

/** Хүсэлт үүнээс удаан хүлээгдвэл сервер унтаж байна гэж үзнэ. */
const SLOW_MS = 3000;
/** Сервер сэрэх хамгийн их хугацаа. Үүнээс хойш ч хариугүй бол «холбогдож чадсангүй». */
const WAKE_TIMEOUT_MS = 120_000;
const RETRY_MS = 5000;

let status: ServerStatus = 'unknown';
const listeners = new Set<() => void>();

function setStatus(next: ServerStatus) {
  if (status === next) return;
  status = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getServerStatus() {
  return status;
}

export function useServerStatus() {
  return useSyncExternalStore(subscribe, getServerStatus);
}

/** Хариу ирсэн (ямар ч статустай JSON) бол сервер ажиллаж байна. */
export function markServerUp() {
  setStatus('up');
}

/**
 * Хүсэлтийг ажиглана: SLOW_MS-ээс удаан бол `waking` төлөвт оруулна.
 * API client (2-р алхам) бүх fetch-ээ үүгээр ороож дуудна.
 */
export async function trackRequest<T>(p: Promise<T>): Promise<T> {
  const timer = setTimeout(() => {
    if (status !== 'up') setStatus('waking');
  }, SLOW_MS);
  try {
    const result = await p;
    return result;
  } finally {
    clearTimeout(timer);
  }
}

const API = import.meta.env.VITE_API_URL;
let wakePromise: Promise<void> | null = null;

/**
 * Апп эхлэхэд `GET /health`-ийг дуудаж серверийг сэрээнэ.
 * Сүлжээний алдаа эсвэл 5xx (Render асаж байх үед 502/503 өгдөг) бол
 * WAKE_TIMEOUT_MS дуустал RETRY_MS тутамд дахин оролдоно.
 */
export function wakeServer(): Promise<void> {
  if (wakePromise) return wakePromise;
  const started = Date.now();

  const attempt = async (): Promise<void> => {
    try {
      const res = await trackRequest(fetch(`${API}/health`, { cache: 'no-store' }));
      if (res.ok) {
        markServerUp();
        return;
      }
      if (res.status < 500) {
        // 4xx ч гэсэн сервер амьд байна гэсэн үг.
        markServerUp();
        return;
      }
    } catch {
      // сүлжээний алдаа: сервер асаж байж магадгүй
    }
    if (Date.now() - started >= WAKE_TIMEOUT_MS) {
      setStatus('down');
      return;
    }
    if (status !== 'up') setStatus('waking');
    await new Promise((r) => setTimeout(r, RETRY_MS));
    return attempt();
  };

  wakePromise = attempt().finally(() => {
    wakePromise = null;
  });
  return wakePromise;
}
