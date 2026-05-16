import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { homeForRole, normalizeRole } from '../constants/roles';
import { PATHS } from '../constants/routes';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={PATHS.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const wanted = allowedRoles.map(normalizeRole).filter(Boolean);
    if (wanted.length > 0 && !wanted.includes(normalizeRole(user.role))) {
      return <Navigate to={homeForRole(user.role)} replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
