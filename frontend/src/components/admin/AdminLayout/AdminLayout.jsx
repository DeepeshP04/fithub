import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../AdminSidebar/AdminSidebar';
import AdminHeader from '../AdminHeader/AdminHeader';
import AdminToast from '../AdminToast/AdminToast';
import './AdminLayout.css';

export default function AdminLayout() {
  const [menuOpen,setMenuOpen]=useState(false);
  return <div className="admin-shell">
    <AdminSidebar open={menuOpen} onClose={()=>setMenuOpen(false)}/>
    <div className="admin-main">
      <AdminHeader onMenu={()=>setMenuOpen(true)}/>
      <main className="admin-content"><Outlet/></main>
    </div>
    <AdminToast/>
  </div>;
}
