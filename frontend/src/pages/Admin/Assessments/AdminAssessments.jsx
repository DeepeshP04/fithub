import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardPlus, Search } from 'lucide-react';
import { api } from '../../../lib/api';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import AdminPagination from '../../../components/admin/AdminPagination/AdminPagination';
import FormModal from '../../../components/admin/FormModal/FormModal';
import './AdminAssessments.css';

const typeLabels = {
  trainer:'Trainer assessment',
  physiotherapy:'Physiotherapy assessment',
};

const assessmentFields = {
  trainer:[
    {name:'training_goal',label:'Training goal',type:'textarea',required:true,max:2000},
    {name:'fitness_assessment',label:'Fitness assessment',type:'textarea',required:true,max:5000},
    {name:'movement_assessment',label:'Movement assessment',type:'textarea',required:true,max:5000},
    {name:'training_plan',label:'Training plan',type:'textarea',required:true,max:5000},
    {name:'progress_notes',label:'Progress notes',type:'textarea',max:5000},
    {name:'review_date',label:'Next review date',type:'date'},
  ],
  physiotherapy:[
    {name:'client_history',label:'Client history',type:'textarea',required:true,max:5000},
    {name:'presenting_complaints',label:'Presenting complaints',type:'textarea',required:true,max:5000},
    {name:'clinical_findings',label:'Clinical findings',type:'textarea',required:true,max:5000},
    {name:'treatment_plan',label:'Treatment plan',type:'textarea',required:true,max:5000},
    {name:'progress_notes',label:'Progress notes',type:'textarea',max:5000},
    {name:'review_date',label:'Next review date',type:'date'},
  ],
};

const notify = (type,message) => window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));

function localDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2,'0');
  const day = String(date.getDate()).padStart(2,'0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function getAssessmentTypes(role) {
  if (role === 'Founder' || role === 'Manager') return ['trainer','physiotherapy'];
  if (role === 'Trainer') return ['trainer'];
  if (role === 'Physiotherapist') return ['physiotherapy'];
  return [];
}

export default function AdminAssessments() {
  const { hasPermission, user } = useAdminAuth();
  const [clientSearch,setClientSearch] = useState('');
  const [clientOptions,setClientOptions] = useState([]);
  const [selectedClient,setSelectedClient] = useState(null);
  const [clientLoading,setClientLoading] = useState(true);
  const [clientError,setClientError] = useState('');
  const [items,setItems] = useState([]);
  const [pagination,setPagination] = useState({page:1,pages:0,total:0});
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [modal,setModal] = useState(null);
  const [saving,setSaving] = useState(false);
  const assessmentTypes = getAssessmentTypes(user?.role);
  const canCreate = hasPermission('assessments.create');
  const visibleClientOptions = useMemo(() => {
    if (!selectedClient || clientOptions.some((client) => String(client.id) === String(selectedClient.id))) {
      return clientOptions;
    }
    return [selectedClient,...clientOptions];
  },[clientOptions,selectedClient]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setClientLoading(true);
      setClientError('');
      const params = new URLSearchParams({page:'1',limit:'20'});
      if (clientSearch.trim()) params.set('q',clientSearch.trim());
      try {
        const result = await api(`/api/admin/clients?${params}`,{signal:controller.signal});
        setClientOptions(result.items);
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setClientError(loadError.message);
      } finally {
        if (!controller.signal.aborted) setClientLoading(false);
      }
    },200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  },[clientSearch]);

  const loadAssessments = useCallback(async ({signal} = {}) => {
    if (!selectedClient) {
      setItems([]);
      setPagination({page:1,pages:0,total:0});
      return;
    }
    setLoading(true);
    setError('');
    const params = new URLSearchParams({page:String(pagination.page),limit:'20'});
    try {
      const result = await api(`/api/admin/clients/${selectedClient.id}/assessments?${params}`,{signal});
      setItems(result.items);
      setPagination(result.pagination);
    } catch (loadError) {
      if (loadError.name !== 'AbortError') setError(loadError.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  },[pagination.page,selectedClient]);

  useEffect(() => {
    const controller = new AbortController();
    loadAssessments({signal:controller.signal});
    return () => controller.abort();
  },[loadAssessments]);

  async function save(values) {
    const { assessment_date, ...assessment_data } = values;
    setSaving(true);
    try {
      await api(`/api/admin/clients/${selectedClient.id}/assessments`,{
        method:'POST',
        body:{assessment_type:modal.type,assessment_date,assessment_data},
      });
      notify('success',`${typeLabels[modal.type]} saved.`);
      setModal(null);
      await loadAssessments();
    } catch (saveError) {
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  function beginAssessment(type) {
    setModal({type});
  }

  return <section className="admin-assessments-page">
    <div className="admin-page-heading">
      <div><p>Append-only assessment history</p><h2>Assessments &amp; Progress</h2></div>
    </div>
    <div className="admin-assessments-client-picker">
      <label className="admin-search"><Search size={16}/><input value={clientSearch} onChange={(event) => setClientSearch(event.target.value)} placeholder="Search clients by ID or name"/></label>
      <label className="admin-assessments-client-picker__select">
        <span>Client</span>
        <select
          value={selectedClient ? String(selectedClient.id) : ''}
          onChange={(event) => {
            const client = visibleClientOptions.find((item) => String(item.id) === event.target.value);
            setSelectedClient(client || null);
            setItems([]);
            setError('');
            setLoading(Boolean(client));
            setPagination((current) => ({...current,page:1}));
          }}
          disabled={clientLoading && visibleClientOptions.length === 0}
        >
          <option value="">Select a client</option>
          {visibleClientOptions.map((client) => <option value={client.id} key={client.id}>{client.client_code} — {client.full_name}</option>)}
        </select>
      </label>
    </div>
    {clientError&&<div className="admin-error-state" role="alert"><strong>Could not load clients.</strong><span>{clientError}</span></div>}
    {selectedClient&&<div className="admin-assessments-selected">
      <div><small>CLIENT</small><h3>{selectedClient.client_code} · {selectedClient.full_name}</h3></div>
      <div className="admin-assessments-actions">
        {canCreate&&selectedClient.is_active&&assessmentTypes.map((type) => <button className="admin-button admin-button--primary" key={type} onClick={() => beginAssessment(type)}><ClipboardPlus size={16}/> Add {typeLabels[type]}</button>)}
      </div>
    </div>}
    {selectedClient&&error&&<div className="admin-error-state" role="alert"><strong>Could not load assessment history.</strong><span>{error}</span><button className="admin-button admin-button--secondary" onClick={() => loadAssessments()}>Try again</button></div>}
    {selectedClient&&loading&&!error?<div className="admin-loading"><span/> Loading assessment history…</div>:selectedClient&&!error&&<div className="admin-assessments-history">
      {items.length===0
        ? <div className="admin-assessments-empty"><strong>No assessments yet</strong><span>New reviews will appear here and remain in this history.</span></div>
        : items.map((item) => <article className="admin-assessment-card" key={item.id}>
          <header><div><span className={`admin-assessment-card__type admin-assessment-card__type--${item.assessment_type}`}>{typeLabels[item.assessment_type]}</span><h3>{item.assessment_date}</h3></div><small>Recorded by {item.created_by_name||'Former staff member'}</small></header>
          <dl>{Object.entries(item.assessment_data).map(([field,value]) => value
            ? <div key={field}><dt>{assessmentFields[item.assessment_type].find((definition) => definition.name === field)?.label || field}</dt><dd>{value}</dd></div>
            : null)}</dl>
        </article>)}
    </div>}
    {selectedClient&&!loading&&!error&&<AdminPagination {...pagination} onChange={(page) => setPagination((current) => ({...current,page}))}/>}
    {modal&&<FormModal
      title={`New ${typeLabels[modal.type]}`}
      fields={[{name:'assessment_date',label:'Assessment date',type:'date',required:true},...assessmentFields[modal.type]]}
      initial={{assessment_date:localDate()}}
      onClose={() => setModal(null)}
      onSave={save}
      saving={saving}
    />}
  </section>;
}
