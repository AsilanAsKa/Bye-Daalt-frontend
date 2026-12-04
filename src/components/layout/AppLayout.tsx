import { Suspense } from 'react';
import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router-dom';
import { CompareBar } from '@/components/listing/CompareBar';
import type { RouteHandle } from '@/router/handle';
import { PageLoader } from '@/components/ui/PageLoader';
import { Header } from './Header';
import { Footer } from './Footer';
import { ServerStatusBanner } from './ServerStatusBanner';

export function AppLayout() {
  const matches = useMatches();
  const handle = (matches[matches.length - 1]?.handle ?? {}) as RouteHandle;
  const showFooter = handle.footer ?? true;
  const { pathname } = useLocation();
  // Харьцуулах самбар: харьцуулах, чат, нэвтрэх хуудаснаас бусад газар.
  const showCompareBar = !['/compare', '/login', '/register'].includes(pathname) && !pathname.startsWith('/chat') && !pathname.endsWith('/edit') && pathname !== '/listings/new';

  return (
    <div className="flex min-h-screen flex-col">
      <ServerStatusBanner />
      {handle.header !== 'none' && <Header variant={handle.header ?? 'solid'} />}
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      {showFooter && <Footer />}
      {showCompareBar && <CompareBar />}
      <ScrollRestoration />
    </div>
  );
}
