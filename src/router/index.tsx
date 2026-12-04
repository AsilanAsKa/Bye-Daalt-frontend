import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthProvider } from '@/auth/AuthContext';
import { RealtimeProvider } from '@/realtime/RealtimeProvider';
import { GuestRoute, ProtectedRoute } from '@/auth/ProtectedRoute';
import RouteErrorPage from '@/pages/RouteErrorPage';
import type { RouteHandle } from './handle';

const HomePage = lazy(() => import('@/pages/HomePage'));
const SearchPage = lazy(() => import('@/pages/SearchPage'));
const MapPage = lazy(() => import('@/pages/MapPage'));
const ListingDetailPage = lazy(() => import('@/pages/ListingDetailPage'));
const ListingFormPage = lazy(() => import('@/pages/ListingFormPage'));
const ComparePage = lazy(() => import('@/pages/ComparePage'));
const SavedPage = lazy(() => import('@/pages/SavedPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/RegisterPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const ChatPage = lazy(() => import('@/pages/ChatPage'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const fullHeight: RouteHandle = { footer: false };
const authPage: RouteHandle = { header: 'none', footer: false };

// Route-ууд docs/screen_endpoint_map.md-ийн дагуу.
// Token шаардлагатай хуудсууд ProtectedRoute дотор (нэвтрээгүй бол /login руу).
export const router = createBrowserRouter([
  {
    element: (
      <AuthProvider>
        <RealtimeProvider>
          <AppLayout />
        </RealtimeProvider>
      </AuthProvider>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      // 🔓 нийтэд нээлттэй
      { path: '/', element: <HomePage />, handle: { header: 'transparent' } satisfies RouteHandle },
      { path: '/search', element: <SearchPage />, handle: fullHeight },
      { path: '/map', element: <MapPage />, handle: fullHeight },
      { path: '/listings/:id', element: <ListingDetailPage /> },
      // Харьцуулалт frontend дээр (localStorage), token шаардахгүй.
      { path: '/compare', element: <ComparePage /> },

      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage />, handle: authPage },
          { path: '/register', element: <RegisterPage />, handle: authPage },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          { path: '/listings/new', element: <ListingFormPage /> },
          { path: '/listings/:id/edit', element: <ListingFormPage /> },
          { path: '/saved', element: <SavedPage /> },
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/chat', element: <ChatPage />, handle: fullHeight },
          { path: '/chat/:id', element: <ChatPage />, handle: fullHeight },
          { path: '/notifications', element: <NotificationsPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
