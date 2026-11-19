import { useEffect,useState } from 'react';
import { api } from '../../../lib/api';
import AdminPagination from '../../../components/admin/AdminPagination/AdminPagination';
import './AdminActivity.css';
const formatDate=(value)=>value?new Date(value).toLocaleString(): '—';
export default function AdminActivity(){
 const [result,setResult]=useState(null);const [page,setPage]=useState(1);const [error,setError]=useState('');const [loading,setLoading]=useState(true);
 useEffect(()=>{let mounted=true;setLoading(true);api(`/api/activity-logs?page=${page}&limit=30`).then((data)=>{if(mounted)setResult(data)}).catch((e)=>{if(mounted)setError(e.message)}).finally(()=>{if(mounted)setLoading(false)});return()=>{mounted=false}},[page]);
 return <section className="admin-activity-page"><div className="admin-page-heading"><div><p>Security and content changes</p><h2>Activity log</h2></div></div>
  {error&&<div className="admin-error-state"><strong>Could not load the activity log.</strong><span>{error}</span></div>}
  {loading&&!error?<div className="admin-loading"><span/> Loading activity…</div>:!error&&<><div className="admin-log-list">{result?.items.length?result.items.map((item)=><article key={item.id}><span className="admin-log-dot"/><div><strong>{item.action.replaceAll('.',' · ')}</strong><small>{item.actor||'Former admin'} · {item.entity_type||'system'}{item.entity_id?` #${item.entity_id}`:''}</small></div><time>{formatDate(item.created_at)}</time></article>):<div className="admin-table__empty">No administrative activity recorded.</div>}</div><AdminPagination {...result.pagination} onChange={setPage}/></>}
 </section>;
}
