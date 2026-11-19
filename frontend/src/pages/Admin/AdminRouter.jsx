import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout/AdminLayout';
import { AdminAuthProvider } from '../../components/admin/auth/AdminAuthContext';
import AdminProtectedRoute, { AdminPermissionRoute } from '../../components/admin/auth/AdminProtectedRoute';
import AdminLogin from './Login/AdminLogin';
import AdminDashboard from './Dashboard/AdminDashboard';
import EntityPage from './EntityPage';
import AdminUsers from './Users/AdminUsers';
import AdminPermissions from './Permissions/AdminPermissions';
import AdminSettings from './Settings/AdminSettings';
import AdminActivity from './Activity/AdminActivity';
import AdminPassword from './Password/AdminPassword';

const guarded=(permission,element)=><AdminPermissionRoute permission={permission}>{element}</AdminPermissionRoute>;

export default function AdminRouter(){
 return <AdminAuthProvider><Routes>
  <Route path="login" element={<AdminLogin/>}/>
  <Route element={<AdminProtectedRoute/>}>
   <Route element={<AdminLayout/>}>
    <Route index element={guarded('dashboard.view',<AdminDashboard/>)}/>
    <Route path="services" element={guarded('services.view',<EntityPage resource="services"/>)}/>
    <Route path="facilities" element={guarded('facilities.view',<EntityPage resource="facilities"/>)}/>
    <Route path="gallery" element={guarded('gallery.view',<EntityPage resource="gallery"/>)}/>
    <Route path="memberships" element={guarded('memberships.view',<EntityPage resource="memberships"/>)}/>
    <Route path="events" element={guarded('events.view',<EntityPage resource="events"/>)}/>
    <Route path="team" element={guarded('team.view',<EntityPage resource="team"/>)}/>
    <Route path="testimonials" element={guarded('testimonials.view',<EntityPage resource="testimonials"/>)}/>
    <Route path="faqs" element={guarded('faqs.view',<EntityPage resource="faqs"/>)}/>
    <Route path="careers" element={guarded('careers.view',<EntityPage resource="careers"/>)}/>
    <Route path="contact-submissions" element={guarded('enquiries.view',<EntityPage resource="contact-submissions"/>)}/>
    <Route path="settings" element={guarded('settings.view',<AdminSettings/>)}/>
    <Route path="users" element={guarded('users.view',<AdminUsers/>)}/>
    <Route path="permissions" element={guarded('users.permissions',<AdminPermissions/>)}/>
    <Route path="activity" element={guarded('logs.view',<AdminActivity/>)}/>
    <Route path="password" element={<AdminPassword/>}/>
    <Route path="*" element={<Navigate to="/admin" replace/>}/>
   </Route>
  </Route>
 </Routes></AdminAuthProvider>;
}
