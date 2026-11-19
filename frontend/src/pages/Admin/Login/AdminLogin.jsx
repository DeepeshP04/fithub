import { useState } from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import './AdminLogin.css';

export default function AdminLogin(){
 const {user,loading,login,authError}=useAdminAuth();
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');
 const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 const location=useLocation();const navigate=useNavigate();
 if(!loading&&user)return <Navigate to="/admin" replace/>;
 async function submit(event){
  event.preventDefault();setError('');setBusy(true);
  try{await login({email,password});navigate(location.state?.from?.pathname||'/admin',{replace:true});}
  catch(loginError){setError(loginError.message)}
  finally{setBusy(false)}
 }
 return <main className="admin-login">
  <div className="admin-login__visual"><div className="admin-login__logo"><span>F</span> FITHUB <small>CONTROL ROOM</small></div><div><span className="eyebrow">MOVE WITH INTENT</span><h1>Better<br/>movement.<br/><em>Better managed.</em></h1><p>Secure workspace for FITHUB management.</p></div><small>AUTHORIZED STAFF ONLY · AGRA</small></div>
  <section className="admin-login__panel"><Link className="admin-login__back" to="/">← Public website</Link><div className="admin-login__form-wrap"><span className="admin-login__icon"><LockKeyhole/></span><small>ADMIN ACCESS</small><h2>Sign in</h2><p>Use your authorized FITHUB admin account.</p>
   {(authError||error)&&<div className="admin-login__error" role="alert">{error||authError}</div>}
   <form onSubmit={submit}><label>Email address<input type="email" autoComplete="username" value={email} onChange={(e)=>setEmail(e.target.value)} required/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e)=>setPassword(e.target.value)} required/></label><button disabled={busy||loading}>{busy?'Signing in…':'Sign in securely'} <ArrowUpRight size={17}/></button></form>
   <small className="admin-login__note">Admin access is provisioned by a FITHUB Founder.</small>
  </div></section>
 </main>;
}
