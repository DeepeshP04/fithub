import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';
import './AdminToast.css';
export default function AdminToast(){
 const [toast,setToast]=useState(null);
 useEffect(()=>{const onToast=(event)=>{setToast(event.detail);window.setTimeout(()=>setToast(null),4500)};window.addEventListener('fithub-admin-toast',onToast);return()=>window.removeEventListener('fithub-admin-toast',onToast)},[]);
 if(!toast)return null;
 const Icon=toast.type==='error'?XCircle:CheckCircle2;
 return <div className={`admin-toast admin-toast--${toast.type||'success'}`} role="status"><Icon size={18}/><span>{toast.message}</span><button onClick={()=>setToast(null)} aria-label="Dismiss"><X size={15}/></button></div>
}
