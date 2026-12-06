import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthProvider } from '@/auth/AuthContext';
import { RealtimeProvider } from '@/realtime/RealtimeProvider';
import { AdminRoute, GuestRoute, PendingRoute, ProtectedRoute } from '@/auth/ProtectedRoute';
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
const UserProfilePage = lazy(() => import('@/pages/UserProfilePage'));
const VerifyEmailPage = lazy(() => import('@/pages/VerifyEmailPage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));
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
      // Нийтийн профайл (UC-11/12).
      { path: '/users/:id', element: <UserProfilePage /> },

      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage />, handle: authPage },
          { path: '/register', element: <RegisterPage />, handle: authPage },
        ],
      },

      // Бүртгүүлсний дараа имэйлийн кодоор баталгаажуулах.
      {
        element: <PendingRoute />,
        children: [{ path: '/verify-email', element: <VerifyEmailPage />, handle: authPage }],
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

      {
        element: <AdminRoute />,
        children: [{ path: '/admin', element: <AdminPage /> }],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
