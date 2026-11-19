import { NavLink } from 'react-router-dom';
import { Activity, BriefcaseBusiness, Building2, CalendarDays, CircleHelp, ClipboardList, Images, LayoutDashboard, MessageSquareQuote, Settings, Shield, SlidersHorizontal, Sparkles, Users, X } from 'lucide-react';
import { useAdminAuth } from '../auth/AdminAuthContext';
import './AdminSidebar.css';

const links = [
  { label:'Dashboard', path:'/admin', icon:LayoutDashboard, permission:'dashboard.view', end:true },
  { label:'Services', path:'/admin/services', icon:Sparkles, permission:'services.view' },
  { label:'Facilities', path:'/admin/facilities', icon:Building2, permission:'facilities.view' },
  { label:'Gallery', path:'/admin/gallery', icon:Images, permission:'gallery.view' },
  { label:'Memberships', path:'/admin/memberships', icon:ClipboardList, permission:'memberships.view' },
  { label:'Events', path:'/admin/events', icon:CalendarDays, permission:'events.view' },
  { label:'Team', path:'/admin/team', icon:Users, permission:'team.view' },
  { label:'Testimonials', path:'/admin/testimonials', icon:MessageSquareQuote, permission:'testimonials.view' },
  { label:'FAQs', path:'/admin/faqs', icon:CircleHelp, permission:'faqs.view' },
  { label:'Careers', path:'/admin/careers', icon:BriefcaseBusiness, permission:'careers.view' },
  { label:'Enquiries', path:'/admin/contact-submissions', icon:MessageSquareQuote, permission:'enquiries.view' },
  { label:'Settings', path:'/admin/settings', icon:Settings, permission:'settings.view' },
  { label:'Admin users', path:'/admin/users', icon:Shield, permission:'users.view' },
  { label:'Role permissions', path:'/admin/permissions', icon:SlidersHorizontal, permission:'users.permissions' },
  { label:'Activity log', path:'/admin/activity', icon:Activity, permission:'logs.view' },
];

export default function AdminSidebar({ open, onClose }) {
  const { hasPermission, user } = useAdminAuth();
  return <>
    {open && <button className="admin-sidebar-scrim" onClick={onClose} aria-label="Close admin navigation"/>}
    <aside className={`admin-sidebar ${open?'admin-sidebar--open':''}`}>
      <div className="admin-sidebar__brand">
        <span className="admin-brand-mark">F</span><span>FITHUB <small>CONTROL ROOM</small></span>
        <button className="admin-sidebar__close" onClick={onClose} aria-label="Close navigation"><X size={20}/></button>
      </div>
      <span className="admin-sidebar__label">WORKSPACE</span>
      <nav aria-label="Admin navigation">
        {links.filter((item)=>hasPermission(item.permission)).map(({label,path,icon:Icon,end})=><NavLink end={end} key={path} to={path} onClick={onClose}><Icon size={18}/><span>{label}</span></NavLink>)}
      </nav>
      <div className="admin-sidebar__user"><div className="admin-avatar">{user?.fullName?.[0]?.toUpperCase()||'F'}</div><div><strong>{user?.fullName}</strong><span>{user?.role}</span></div></div>
    </aside>
  </>;
}
