import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ChevronDown, KeyRound } from 'lucide-react';
import { useAdminAuth } from '../auth/AdminAuthContext';
import { getAdminModule } from '../../../pages/Admin/modules/registry';
import './AdminHeader.css';

export default function AdminHeader({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAdminAuth();
  const [menuOpen,setMenuOpen]=useState(false);
  const module=getAdminModule(pathname);
  const title=module?.title||'Admin';
  async function signOut(){
    try { await logout(); navigate('/admin/login',{replace:true}); }
    catch(error){ window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type:'error',message:error.message}})); }
  }
  return <header className="admin-header">
    <button className="admin-header__menu" onClick={onMenu} aria-label="Open admin navigation"><Menu/></button>
    <div className="admin-header__page"><nav className="admin-breadcrumb" aria-label="Breadcrumb"><Link to="/admin">Dashboard</Link>{title!=='Dashboard'&&<><span aria-hidden="true">/</span><span aria-current="page">{title}</span></>}</nav><h1>{title}</h1></div>
    <div className="admin-header__account">
      <button onClick={()=>setMenuOpen(!menuOpen)} aria-expanded={menuOpen}><span className="admin-avatar">{user?.fullName?.[0]?.toUpperCase()}</span><span><strong>{user?.fullName}</strong><small>{user?.role}</small></span><ChevronDown size={16}/></button>
      {menuOpen&&<div className="admin-account-menu"><Link to="/admin/password" onClick={()=>setMenuOpen(false)}><KeyRound size={15}/> Change password</Link><button onClick={signOut}><LogOut size={15}/> Sign out</button></div>}
    </div>
  </header>;
}
