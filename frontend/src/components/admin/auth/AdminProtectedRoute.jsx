import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext';
import './AdminProtectedRoute.css';

export default function AdminProtectedRoute({ permission }) {
  const { user, loading } = useAdminAuth();
  const location = useLocation();
  if (loading) return <div className="admin-auth-state">Checking your admin session…</div>;
  if (!user) return <Navigate to="/admin/login" state={{ from:location }} replace />;
  if (permission) return <PermissionGate permission={permission}/>;
  return <Outlet/>;
}

export function AdminPermissionRoute({ permission, children }) {
  const { permissions } = useAdminAuth();
  if (!permissions.includes(permission)) {
    return <div className="admin-auth-state"><strong>Access restricted</strong><span>Your account does not have the required permission.</span></div>;
  }
  return children || <Outlet/>;
}
