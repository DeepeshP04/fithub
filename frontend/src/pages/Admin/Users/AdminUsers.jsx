import { useEffect,useState } from 'react';
import { Plus,RotateCw } from 'lucide-react';
import { api } from '../../../lib/api';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import DataTable from '../../../components/admin/DataTable/DataTable';
import FormModal from '../../../components/admin/FormModal/FormModal';
import ConfirmDialog from '../../../components/admin/ConfirmDialog/ConfirmDialog';
import './AdminUsers.css';
const fields=[
 {name:'full_name',label:'Full name',type:'text',required:true},
 {name:'email',label:'Email',type:'email',required:true},
 {name:'password',label:'Password',type:'password',required:true,omitIfEmpty:true},
 {name:'role',label:'Role',type:'select',required:true,options:['Manager','Founder']},
 {name:'is_active',label:'Account active',type:'boolean'},
];
const notify=(type,message)=>window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));
export default function AdminUsers(){
 const {hasPermission,user}=useAdminAuth();
 const [items,setItems]=useState([]);const [error,setError]=useState('');const [loading,setLoading]=useState(true);
 const [modal,setModal]=useState(null);const [deleting,setDeleting]=useState(null);const [busy,setBusy]=useState(false);
 const canCreate=hasPermission('users.create'),canEdit=hasPermission('users.edit'),canDelete=hasPermission('users.delete');
 async function load(){setLoading(true);setError('');try{const result=await api('/api/admin-users');setItems(result.items)}catch(e){setError(e.message)}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 async function save(values){
  setBusy(true);
  try{
   const body={full_name:values.full_name,email:values.email,role:values.role};
   if(values.password)body.password=values.password;
   if(modal.item){body.is_active=Boolean(values.is_active);await api(`/api/admin-users/${modal.item.id}`,{method:'PATCH',body})}
   else await api('/api/admin-users',{method:'POST',body});
   notify('success','Admin account saved.');setModal(null);await load();
  }catch(e){throw e}finally{setBusy(false)}
 }
 async function remove(){
  if(!deleting)return;setBusy(true);
  try{await api(`/api/admin-users/${deleting.id}`,{method:'DELETE'});notify('success','Admin account deleted.');setDeleting(null);await load()}
  catch(e){notify('error',e.message);setDeleting(null)}finally{setBusy(false)}
 }
 return <section className="admin-users-page">
  <div className="admin-page-heading"><div><p>Founder-only account administration</p><h2>Admin users</h2></div><div className="admin-users-actions"><button className="admin-refresh" onClick={load} aria-label="Refresh admin users"><RotateCw size={15}/></button>{canCreate&&<button className="admin-button admin-button--primary" onClick={()=>setModal({item:null})}><Plus size={16}/> Add admin</button>}</div></div>
  {error&&<div className="admin-error-state" role="alert"><strong>Could not load admin accounts.</strong><span>{error}</span><button className="admin-button admin-button--secondary" onClick={load}>Try again</button></div>}
  {loading&&!error?<div className="admin-loading"><span/> Loading accounts…</div>:!error&&<DataTable columns={[{key:'full_name',label:'Name'},{key:'email',label:'Email'},{key:'role',label:'Role'},{key:'is_active',label:'Active',boolean:true},{key:'last_login_at',label:'Last login'}]} items={items} canEdit={canEdit} canDelete={canDelete} onEdit={(item)=>setModal({item:{...item,password:'',role:item.role}})} onDelete={(item)=>setDeleting(item)}/>}
  <p className="admin-users-note">The last active Founder account cannot be deactivated, demoted, or deleted. Your current account: {user?.email}</p>
  {modal&&<FormModal title={modal.item?'Edit admin account':'Create admin account'} fields={fields.map((field)=>({...field,required:field.name==='password'?!modal.item:field.required}))} initial={modal.item||{is_active:true,role:'Manager'}} onClose={()=>setModal(null)} onSave={save} saving={busy} canPublish/>}
  {deleting&&<ConfirmDialog title="Delete admin account?" message={`The account for ${deleting.full_name} (${deleting.email}) will be removed and its sessions revoked.`} onCancel={()=>setDeleting(null)} onConfirm={remove} busy={busy}/>}
 </section>;
}
