import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RotateCw, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../../../lib/api';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import DataTable from '../../../components/admin/DataTable/DataTable';
import AdminPagination from '../../../components/admin/AdminPagination/AdminPagination';
import FormModal from '../../../components/admin/FormModal/FormModal';
import './AdminClients.css';

const unassigned = 'Unassigned';
const notify = (type,message) => window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));

export default function AdminClients() {
  const { hasPermission } = useAdminAuth();
  const [items,setItems] = useState([]);
  const [staffOptions,setStaffOptions] = useState([]);
  const [pagination,setPagination] = useState({page:1,pages:0,total:0});
  const [searchText,setSearchText] = useState('');
  const [query,setQuery] = useState('');
  const [status,setStatus] = useState('');
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [modal,setModal] = useState(null);
  const [saving,setSaving] = useState(false);
  const canCreate = hasPermission('clients.create');
  const canEdit = hasPermission('clients.edit');
  const canDeactivate = hasPermission('clients.deactivate');
  const canAssign = hasPermission('clients.assign');
  const staffLabels = useMemo(
    () => new Map(staffOptions.map((staff) => [String(staff.id),`${staff.staff_code} — ${staff.full_name} (${staff.role})`])),
    [staffOptions]
  );

  const load = useCallback(async ({signal} = {}) => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({page:String(pagination.page),limit:'20'});
    if (query) params.set('q',query);
    if (status) params.set('status',status);
    try {
      const requests = [api(`/api/admin/clients?${params}`,{signal})];
      if (canAssign) requests.push(api('/api/admin/clients/staff-options',{signal}));
      const [result,staffResult] = await Promise.all(requests);
      setItems(result.items);
      setPagination(result.pagination);
      setStaffOptions(staffResult?.items || []);
    } catch (loadError) {
      if (loadError.name !== 'AbortError') setError(loadError.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  },[canAssign,pagination.page,query,status]);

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

  const formFields = [
    {name:'full_name',label:'Full name',type:'text',required:true,max:120},
    {name:'email',label:'Email',type:'email',max:190},
    {name:'phone',label:'Phone',type:'tel',max:50},
    ...(canAssign?[{
      name:'assigned_staff_profile_id',
      label:'Primary staff member',
      type:'select',
      options:[unassigned,...staffLabels.values()],
    }]:[]),
    ...(modal?.item&&canDeactivate?[{name:'is_active',label:'Client active',type:'boolean'}]:[]),
  ];

  async function save(values) {
    const body = {...values};
    if (canAssign) {
      const label = body.assigned_staff_profile_id || unassigned;
      const currentLabel = modal.initial.assigned_staff_profile_id || unassigned;
      if (modal.item && label === currentLabel) {
        delete body.assigned_staff_profile_id;
      } else {
        const selectedStaff = staffOptions.find((staff) => staffLabels.get(String(staff.id)) === label);
        body.assigned_staff_profile_id = selectedStaff ? Number(selectedStaff.id) : null;
      }
    }
    setSaving(true);
    try {
      if (modal.item) {
        await api(`/api/admin/clients/${modal.item.id}`,{method:'PATCH',body});
      } else {
        await api('/api/admin/clients',{method:'POST',body});
      }
      notify('success',`Client record ${modal.item?'updated':'created'}.`);
      setModal(null);
      await load();
    } catch (saveError) {
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  function openClientForm(item = null) {
    const assignedStaffLabel = item?.assigned_staff_profile_id == null
      ? unassigned
      : staffLabels.get(String(item.assigned_staff_profile_id)) || unassigned;
    setModal({
      item,
      initial:item
        ? {...item,assigned_staff_profile_id:assignedStaffLabel}
        : {assigned_staff_profile_id:unassigned,is_active:true},
    });
  }

  return <section className="admin-clients-page">
    <div className="admin-page-heading">
      <div><p>Client profiles and primary staff allocation</p><h2>Clients</h2></div>
      <div className="admin-clients-actions">
        <button className="admin-refresh" onClick={() => load()} disabled={loading} aria-label="Refresh clients"><RotateCw size={15}/></button>
        {canCreate&&<button className="admin-button admin-button--primary" onClick={() => openClientForm()} disabled={loading}><Plus size={16}/> Add client</button>}
      </div>
    </div>
    <div className="admin-toolbar">
      <label className="admin-search"><Search size={16}/><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search Client ID, name, or contact"/></label>
      <label className="admin-filter"><SlidersHorizontal size={15}/><select value={status} onChange={(event) => {setStatus(event.target.value);setPagination((current) => ({...current,page:1}))}}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
    </div>
    {error&&<div className="admin-error-state" role="alert"><strong>Could not load clients.</strong><span>{error}</span><button className="admin-button admin-button--secondary" onClick={() => load()}>Try again</button></div>}
    {loading&&!error?<div className="admin-loading"><span/> Loading clients…</div>:!error&&<DataTable
      columns={[
        {key:'client_code',label:'Client ID'},
        {key:'full_name',label:'Name'},
        {key:'email',label:'Email'},
        {key:'phone',label:'Phone'},
        {key:'assigned_staff_name',label:'Primary staff'},
        {key:'assigned_staff_role',label:'Staff role'},
        {key:'is_active',label:'Active',boolean:true},
      ]}
      items={items}
      canEdit={canEdit}
      canDelete={false}
      canCreate={canCreate}
      onEdit={openClientForm}
      emptyLabel="No client records match these filters."
    />}
    {!loading&&!error&&<AdminPagination {...pagination} onChange={(page) => setPagination((current) => ({...current,page}))}/>}
    {modal&&<FormModal
      title={modal.item?'Edit client profile':'Create client profile'}
      fields={formFields}
      initial={modal.initial}
      onClose={() => setModal(null)}
      onSave={save}
      saving={saving}
    />}
  </section>;
}
