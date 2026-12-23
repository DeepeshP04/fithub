import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout/AdminLayout';
import { AdminAuthProvider, useAdminAuth } from '../../components/admin/auth/AdminAuthContext';
import AdminProtectedRoute, { AdminPermissionRoute } from '../../components/admin/auth/AdminProtectedRoute';
import AdminLogin from './Login/AdminLogin';
import { ADMIN_MODULES } from './modules/registry';

function AdminIndexRoute() {
  const { permissions } = useAdminAuth();
  const dashboard = ADMIN_MODULES.find((module) => module.index);
  if (dashboard && permissions.includes(dashboard.permission)) {
    const Page = dashboard.component;
    return <Page {...dashboard.props}/>;
  }
  const firstAllowedModule = ADMIN_MODULES.find(
    (module) => module.inNavigation && module.permission && permissions.includes(module.permission)
  );
  return firstAllowedModule
    ? <Navigate to={firstAllowedModule.href} replace/>
    : <div className="admin-auth-state"><strong>No admin modules available</strong><span>Ask a Founder to review your account permissions.</span></div>;
}

export default function AdminRouter(){
 return <AdminAuthProvider><Routes>
  <Route path="login" element={<AdminLogin/>}/>
  <Route element={<AdminProtectedRoute/>}>
   <Route element={<AdminLayout/>}>
    {ADMIN_MODULES.map((module) => {
      if (module.index) return <Route index element={<AdminIndexRoute/>} key={module.id}/>;
      const Page = module.component;
      const page = <Page {...module.props}/>;
      const element = module.permission
        ? <AdminPermissionRoute permission={module.permission}>{page}</AdminPermissionRoute>
        : page;

      return <Route path={module.path} element={element} key={module.id}/>;
    })}
    <Route path="*" element={<Navigate to="/admin" replace/>}/>
   </Route>
  </Route>
 </Routes></AdminAuthProvider>;
}
