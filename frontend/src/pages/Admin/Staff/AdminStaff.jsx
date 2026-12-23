import { useCallback, useEffect, useState } from 'react';
import { Plus, RotateCw, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../../../lib/api';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import DataTable from '../../../components/admin/DataTable/DataTable';
import AdminPagination from '../../../components/admin/AdminPagination/AdminPagination';
import FormModal from '../../../components/admin/FormModal/FormModal';
import './AdminStaff.css';

const staffRoles = ['Manager','Trainer','Physiotherapist'];
const nonManagerRoles = ['Trainer','Physiotherapist'];
const notify = (type,message) => window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));

export default function AdminStaff() {
  const { hasPermission, user } = useAdminAuth();
  const [items,setItems] = useState([]);
  const [pagination,setPagination] = useState({page:1,pages:0,total:0});
  const [searchText,setSearchText] = useState('');
  const [query,setQuery] = useState('');
  const [role,setRole] = useState('');
  const [status,setStatus] = useState('');
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [modal,setModal] = useState(null);
  const [saving,setSaving] = useState(false);
  const canCreate = hasPermission('staff.create');
  const canEdit = hasPermission('staff.edit');
  const canDeactivate = hasPermission('staff.deactivate');
  const availableRoles = user?.role === 'Founder' ? staffRoles : nonManagerRoles;

  const load = useCallback(async ({signal} = {}) => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({page:String(pagination.page),limit:'20'});
    if (query) params.set('q',query);
    if (role) params.set('role',role);
    if (status) params.set('status',status);
    try {
      const result = await api(`/api/admin/staff?${params}`,{signal});
      setItems(result.items);
      setPagination(result.pagination);
    } catch (loadError) {
      if (loadError.name !== 'AbortError') setError(loadError.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  },[pagination.page,query,role,status]);

  useEffect(() => {
    const controller = new AbortController();
    load({signal:controller.signal});
    return () => controller.abort();
  },[load]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPagination((current) => ({...current,page:1}));
      setQuery(searchText.trim());
    },250);
    return () => window.clearTimeout(timer);
  },[searchText]);

  async function save(values) {
    setSaving(true);
    try {
      if (modal.item) {
        await api(`/api/admin/staff/${modal.item.id}`,{method:'PATCH',body:values});
      } else {
        await api('/api/admin/staff',{method:'POST',body:values});
      }
      notify('success',`Staff account ${modal.item?'updated':'created'}.`);
      setModal(null);
      await load();
    } catch (saveError) {
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  const formFields = [
    {name:'full_name',label:'Full name',type:'text',required:true,max:120},
    {name:'email',label:'Email',type:'email',required:true,max:190},
    ...(!modal?.item?[{name:'password',label:'Initial password (share securely)',type:'password',required:true}]:[]),
    {name:'role',label:'Staff role',type:'select',required:true,options:availableRoles},
    ...(modal?.item&&canDeactivate?[{name:'is_active',label:'Account active',type:'boolean'}]:[]),
  ];

  return <section className="admin-staff-page">
    <div className="admin-page-heading">
      <div><p>Staff accounts and role-based access</p><h2>Staff Management</h2></div>
      <div className="admin-staff-actions">
        <button className="admin-refresh" onClick={() => load()} disabled={loading} aria-label="Refresh staff"><RotateCw size={15}/></button>
        {canCreate&&<button className="admin-button admin-button--primary" onClick={() => setModal({item:null})}><Plus size={16}/> Add staff</button>}
      </div>
    </div>
    <div className="admin-toolbar">
      <label className="admin-search"><Search size={16}/><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search name, email, or Staff ID"/></label>
      <label className="admin-filter"><SlidersHorizontal size={15}/><select value={role} onChange={(event) => {setRole(event.target.value);setPagination((current) => ({...current,page:1}))}}><option value="">All roles</option>{availableRoles.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
      <label className="admin-filter"><select value={status} onChange={(event) => {setStatus(event.target.value);setPagination((current) => ({...current,page:1}))}}><option value="">All account statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
    </div>
    {error&&<div className="admin-error-state" role="alert"><strong>Could not load staff.</strong><span>{error}</span><button className="admin-button admin-button--secondary" onClick={() => load()}>Try again</button></div>}
    {loading&&!error?<div className="admin-loading"><span/> Loading staff…</div>:!error&&<DataTable
      columns={[
        {key:'staff_code',label:'Staff ID'},
        {key:'full_name',label:'Name'},
        {key:'email',label:'Email'},
        {key:'role',label:'Role'},
        {key:'is_active',label:'Active',boolean:true},
        {key:'last_login_at',label:'Last login'},
      ]}
      items={items}
      canEdit={canEdit}
      canDelete={false}
      canCreate={canCreate}
      onEdit={(item) => setModal({item})}
      emptyLabel="No staff accounts match these filters."
    />}
    {!loading&&!error&&<AdminPagination {...pagination} onChange={(page) => setPagination((current) => ({...current,page}))}/>}
    {modal&&<FormModal
      title={modal.item?'Edit staff account':'Create staff account'}
      fields={formFields.map((field) => ({...field,required:field.name==='password'?!modal.item:field.required}))}
      initial={modal.item||{role:availableRoles[0],is_active:true}}
      onClose={() => setModal(null)}
      onSave={save}
      saving={saving}
    />}
  </section>;
}
