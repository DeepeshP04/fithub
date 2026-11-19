import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal, RotateCw } from 'lucide-react';
import { api } from '../../lib/api';
import { useAdminAuth } from '../../components/admin/auth/AdminAuthContext';
import DataTable from '../../components/admin/DataTable/DataTable';
import AdminPagination from '../../components/admin/AdminPagination/AdminPagination';
import FormModal from '../../components/admin/FormModal/FormModal';
import ConfirmDialog from '../../components/admin/ConfirmDialog/ConfirmDialog';
import { ADMIN_MODULES } from './modules';
import './EntityPage.css';

const notify=(type,message)=>window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));

export default function EntityPage({ resource }) {
  const module=ADMIN_MODULES[resource];
  const {hasPermission}=useAdminAuth();
  const [items,setItems]=useState([]);
  const [pagination,setPagination]=useState({page:1,pages:0,total:0});
  const [query,setQuery]=useState('');
  const [searchText,setSearchText]=useState('');
  const [status,setStatus]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [modal,setModal]=useState(null);
  const [deleteItem,setDeleteItem]=useState(null);
  const [saving,setSaving]=useState(false);
  const canCreate=module.canCreate&&hasPermission(module.createPermission||`${module.permission}.create`);
  const canEdit=hasPermission(resource==='contact-submissions'?'enquiries.update':`${module.permission}.edit`);
  const canDelete=hasPermission(`${module.permission}.delete`);
  const canPublish=hasPermission(`${module.permission}.publish`);
  const canUpload=hasPermission('gallery.upload');
  const statusOptions=useMemo(()=>module.fields.find((field)=>field.name==='publication_status'||field.name==='status')?.options||[],[module]);

  const load=useCallback(async({signal}={})=>{
    setLoading(true);setError('');
    const params=new URLSearchParams({page:String(pagination.page),limit:'20'});
    if(query)params.set('q',query);
    if(status)params.set('status',status);
    try{
      const result=await api(`/api/admin/${module.endpoint}?${params}`,{signal});
      setItems(result.items);setPagination(result.pagination);
    }catch(loadError){if(loadError.name!=='AbortError')setError(loadError.message)}
    finally{setLoading(false)}
  },[module.endpoint,pagination.page,query,status]);
  useEffect(()=>{const controller=new AbortController();load({signal:controller.signal});return()=>controller.abort()},[load]);
  useEffect(()=>{const timer=window.setTimeout(()=>{setPagination((current)=>({...current,page:1}));setQuery(searchText.trim())},250);return()=>window.clearTimeout(timer)},[searchText]);

  async function save(values){
    setSaving(true);
    try{
      if(modal?.item)await api(`/api/admin/${module.endpoint}/${modal.item.id}`,{method:'PATCH',body:values});
      else await api(`/api/admin/${module.endpoint}`,{method:'POST',body:values});
      notify('success',`${module.title} saved.`);
      setModal(null);
      await load();
    }catch(saveError){throw saveError}
    finally{setSaving(false)}
  }
  async function remove(){
    if(!deleteItem)return;
    setSaving(true);
    try{
      await api(`/api/admin/${module.endpoint}/${deleteItem.id}`,{method:'DELETE'});
      notify('success','Record deleted.');
      setDeleteItem(null);
      if(items.length===1&&pagination.page>1)setPagination((current)=>({...current,page:current.page-1}));
      else await load();
    }catch(removeError){notify('error',removeError.message);setDeleteItem(null)}
    finally{setSaving(false)}
  }

  const formFields=module.fields;
  return <section className="admin-entity-page">
    <div className="admin-page-heading"><div><p>Manage FITHUB website content</p><h2>{module.title}</h2></div>{canCreate&&<button className="admin-button admin-button--primary" onClick={()=>setModal({item:null})}><Plus size={16}/> Add new</button>}</div>
    <div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input value={searchText} onChange={(e)=>setSearchText(e.target.value)} placeholder={`Search ${module.title.toLowerCase()}…`}/></label>
      {statusOptions.length>0&&<label className="admin-filter"><SlidersHorizontal size={15}/><select value={status} onChange={(e)=>{setStatus(e.target.value);setPagination((current)=>({...current,page:1}))}}><option value="">All statuses</option>{statusOptions.map((option)=><option value={option} key={option}>{option.replaceAll('_',' ')}</option>)}</select></label>}
      <button className="admin-refresh" onClick={()=>load()} disabled={loading} aria-label="Refresh records"><RotateCw size={15}/></button>
    </div>
    {error&&<div className="admin-error-state" role="alert"><strong>Could not load {module.title.toLowerCase()}.</strong><span>{error}</span><button className="admin-button admin-button--secondary" onClick={()=>load()}>Try again</button></div>}
    {loading&&!error?<div className="admin-loading"><span/> Loading records…</div>:!error&&<DataTable columns={module.columns} items={items} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} onEdit={(item)=>setModal({item})} onDelete={setDeleteItem}/>}
    {!loading&&!error&&<AdminPagination {...pagination} onChange={(page)=>setPagination((current)=>({...current,page}))}/>}
    {modal&&<FormModal title={modal.item?`Edit ${module.title.slice(0,-1)}`:`Add ${module.title.slice(0,-1)}`} fields={formFields} initial={modal.item||{}} onClose={()=>setModal(null)} onSave={save} saving={saving} canPublish={canPublish} canUpload={canUpload}/>}
    {deleteItem&&<ConfirmDialog title="Delete this record?" message={`“${deleteItem.name||deleteItem.title||deleteItem.question||deleteItem.job_title||deleteItem.member_name||`#${deleteItem.id}`}” will be permanently removed.`} onCancel={()=>setDeleteItem(null)} onConfirm={remove} busy={saving}/>}
  </section>;
}
