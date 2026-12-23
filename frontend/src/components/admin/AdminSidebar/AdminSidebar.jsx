import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAdminAuth } from '../auth/AdminAuthContext';
import { ADMIN_MODULES } from '../../../pages/Admin/modules/registry';
import './AdminSidebar.css';

export default function AdminSidebar({ open, onClose }) {
  const { hasPermission, user } = useAdminAuth();
  const links = ADMIN_MODULES.filter((module) => module.inNavigation);
  return <>
    {open && <button className="admin-sidebar-scrim" onClick={onClose} aria-label="Close admin navigation"/>}
    <aside className={`admin-sidebar ${open?'admin-sidebar--open':''}`}>
      <div className="admin-sidebar__brand">
        <span className="admin-brand-mark">F</span><span>FITHUB <small>CONTROL ROOM</small></span>
        <button className="admin-sidebar__close" onClick={onClose} aria-label="Close navigation"><X size={20}/></button>
      </div>
      <span className="admin-sidebar__label">WORKSPACE</span>
      <nav aria-label="Admin navigation">
        {links.filter((item)=>hasPermission(item.permission)).map(({id,title,href,icon:Icon,index})=><NavLink end={index} key={id} to={href} onClick={onClose}><Icon size={18}/><span>{title}</span></NavLink>)}
      </nav>
      <div className="admin-sidebar__user"><div className="admin-avatar">{user?.fullName?.[0]?.toUpperCase()||'F'}</div><div><strong>{user?.fullName}</strong><span>{user?.role}</span></div></div>
    </aside>
  </>;
}
