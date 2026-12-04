import { Suspense } from 'react';
import { Outlet, ScrollRestoration, useMatches } from 'react-router-dom';
import type { RouteHandle } from '@/router/handle';
import { PageLoader } from '@/components/ui/PageLoader';
import { Header } from './Header';
import { Footer } from './Footer';
import { ServerStatusBanner } from './ServerStatusBanner';

export function AppLayout() {
  const matches = useMatches();
  const handle = (matches[matches.length - 1]?.handle ?? {}) as RouteHandle;
  const showFooter = handle.footer ?? true;

  return (
    <div className="flex min-h-screen flex-col">
      <ServerStatusBanner />
      <Header variant={handle.header ?? 'solid'} />
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      {showFooter && <Footer />}
      <ScrollRestoration />
    </div>
  );
}
