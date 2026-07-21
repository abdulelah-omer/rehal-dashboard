import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { usePageSpinner } from '@/hooks/usePageSpinner';
import { LoadingProvider } from '@/contexts/LoadingContext';
import { AppShell } from '@/layouts/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { BoardPage } from '@/pages/BoardPage';
import { IntakePage } from '@/pages/IntakePage';
import { FlightsPage } from '@/pages/FlightsPage';
import { FlightDetailPage } from '@/pages/FlightDetailPage';
import { LoadPlanPage } from '@/pages/LoadPlanPage';
import { InvoicesPage } from '@/pages/InvoicesPage';
import { InvoiceDetailPage } from '@/pages/InvoiceDetailPage';
import { ShipmentDetailPage } from '@/pages/ShipmentDetailPage';
import { AdminPage } from '@/pages/AdminPage';
import { TrackingPage } from '@/pages/TrackingPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import type { Role } from '@/types/domain';

function RouteSpinner() {
  usePageSpinner();
  return <Outlet />;
}

function Providers() {
  return (
    <LoadingProvider>
      <AuthProvider>
        <RouteSpinner />
      </AuthProvider>
    </LoadingProvider>
  );
}

/** Where each role lands after login. */
export function homeFor(role: Role): string {
  return role === 'client_viewer' ? '/tracking' : '/';
}

function Protected({ roles }: { roles?: Role[] }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

function GuestOnly() {
  const { user } = useAuth();
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <Providers />,
    errorElement: <RouteErrorPage />,
    children: [
      { element: <GuestOnly />, children: [{ path: '/login', element: <LoginPage /> }] },
      {
        element: <Protected roles={['admin', 'ops', 'handler', 'airline_staff']} />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/', element: <BoardPage /> },
              { path: '/shipments/:ref', element: <ShipmentDetailPage /> },
              { path: '/intake', element: <IntakePage /> },
              { path: '/flights', element: <FlightsPage /> },
              { path: '/flights/:flightNumber', element: <FlightDetailPage /> },
              { path: '/flights/:flightNumber/load', element: <LoadPlanPage /> },
              { path: '/invoices', element: <InvoicesPage /> },
              { path: '/invoices/:id', element: <InvoiceDetailPage /> },
              {
                /* Admin console — admin only, everyone else bounces home. */
                element: <Protected roles={['admin']} />,
                children: [{ path: '/admin/:section?', element: <AdminPage /> }],
              },
            ],
          },
        ],
      },
      {
        /* Clients land here; admin gets the all-clients view of the same page. */
        element: <Protected roles={['client_viewer', 'admin']} />,
        children: [{ path: '/tracking', element: <TrackingPage /> }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
