import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import './AdminPassword.css';
export default function AdminPassword(){
 const {changePassword}=useAdminAuth();const navigate=useNavigate();
 const [currentPassword,setCurrent]=useState('');const [newPassword,setNext]=useState('');const [confirm,setConfirm]=useState('');
 const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 async function submit(event){event.preventDefault();setError('');if(newPassword!==confirm){setError('New passwords do not match.');return}setBusy(true);try{await changePassword({currentPassword,newPassword});navigate('/admin/login',{replace:true,state:{message:'Password updated. Sign in with your new password.'}})}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <section className="admin-password-page"><div className="admin-page-heading"><div><p>Secure your management account</p><h2>Change password</h2></div></div><form onSubmit={submit}><p>Changing your password signs out all active sessions.</p><label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={(e)=>setCurrent(e.target.value)} required/></label><label>New password <small>At least 12 characters</small><input type="password" autoComplete="new-password" minLength={12} value={newPassword} onChange={(e)=>setNext(e.target.value)} required/></label><label>Confirm new password<input type="password" autoComplete="new-password" minLength={12} value={confirm} onChange={(e)=>setConfirm(e.target.value)} required/></label>{error&&<div className="admin-form-error" role="alert">{error}</div>}<button className="admin-button admin-button--primary" disabled={busy}>{busy?'Updating…':'Update password'}</button></form></section>;
}
