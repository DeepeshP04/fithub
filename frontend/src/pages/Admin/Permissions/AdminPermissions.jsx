import { useEffect,useState } from 'react';
import { api } from '../../../lib/api';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import './AdminPermissions.css';
const notify=(type,message)=>window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));
const description=(permission)=>permission.split('.')[1].replaceAll('_',' ');
export default function AdminPermissions(){
 const [data,setData]=useState(null);const [selected,setSelected]=useState([]);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 const {hasPermission}=useAdminAuth();
 useEffect(()=>{let mounted=true;api('/api/permissions').then((result)=>{if(mounted){setData(result);setSelected(result.roles.Manager)}}).catch((e)=>{if(mounted)setError(e.message)});return()=>{mounted=false}},[]);
 function toggle(permission){setSelected((current)=>current.includes(permission)?current.filter((item)=>item!==permission):[...current,permission])}
 async function save(){setBusy(true);setError('');try{const result=await api('/api/permissions/manager',{method:'PUT',body:{permissions:selected}});setSelected(result.permissions);notify('success','Manager permissions updated.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 if(!hasPermission('users.permissions'))return <div className="admin-auth-state"><strong>Access restricted</strong><span>Only a Founder can change role permissions.</span></div>;
 if(error&&!data)return <div className="admin-error-state"><strong>Could not load permissions.</strong><span>{error}</span></div>;
 if(!data)return <div className="admin-loading"><span/> Loading permissions…</div>;
 const groups=Object.groupBy?Object.groupBy(data.all,(item)=>item.split('.')[0]):data.all.reduce((result,item)=>{const group=item.split('.')[0];(result[group] ||= []).push(item);return result},{});
 return <section className="admin-permissions-page">
  <div className="admin-page-heading"><div><p>Role-based access control · Founder only</p><h2>Manager permissions</h2></div><button className="admin-button admin-button--primary" onClick={save} disabled={busy}>{busy?'Saving…':'Save permissions'}</button></div>
  <div className="admin-permissions-warning"><strong>Access control changes take effect on the next API request.</strong><span>Founder-only account operations remain restricted even if a Manager receives a related permission.</span></div>
  <div className="admin-permission-groups">{Object.entries(groups).map(([group,permissions])=><section key={group}><header><h3>{group.replaceAll('_',' ')}</h3><span>{permissions.filter((item)=>selected.includes(item)).length} / {permissions.length} enabled</span></header>{permissions.map((permission)=><label key={permission}><span><strong>{description(permission)}</strong><small>{permission}</small></span><input type="checkbox" checked={selected.includes(permission)} onChange={()=>toggle(permission)}/></label>)}</section>)}</div>
  {error&&<p className="admin-permissions-error" role="alert">{error}</p>}
 </section>;
}
