/** `/login`-ий `state.from`-оос нэвтэрсний дараа буцах хаяг. */
export function redirectTarget(state: unknown): string {
  const from = (state as { from?: { pathname?: string; search?: string } } | null)?.from;
  if (!from?.pathname || from.pathname === '/login' || from.pathname === '/register') return '/';
  return from.pathname + (from.search ?? '');
}
