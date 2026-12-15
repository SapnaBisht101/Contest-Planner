import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import ErrorBanner from '../components/common/ErrorBanner.jsx';

export default function ProtectedRoute() {
  const { user, loading, sessionError } = useAuth();
  const location = useLocation();

  if (loading) return <p className="p-8 text-sm text-muted">Loading…</p>;
  if (sessionError) return <div className="p-8"><ErrorBanner message={sessionError} /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
