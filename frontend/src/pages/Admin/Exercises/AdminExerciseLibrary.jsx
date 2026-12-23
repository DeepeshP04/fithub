import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Plus, RotateCw, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../../../lib/api';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import AdminPagination from '../../../components/admin/AdminPagination/AdminPagination';
import FormModal from '../../../components/admin/FormModal/FormModal';
import { ADMIN_MODULES } from '../modules';
import './AdminExerciseLibrary.css';

const module = ADMIN_MODULES.exercises;
const notify = (type,message) => window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));

export default function AdminExerciseLibrary() {
  const { hasPermission } = useAdminAuth();
  const [items,setItems] = useState([]);
  const [pagination,setPagination] = useState({page:1,pages:0,total:0});
  const [searchText,setSearchText] = useState('');
  const [query,setQuery] = useState('');
  const [status,setStatus] = useState('');
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [modal,setModal] = useState(null);
  const [saving,setSaving] = useState(false);
  const canCreate = hasPermission('exercises.create');
  const canEdit = hasPermission('exercises.edit');
  const canPublish = hasPermission('exercises.publish');
  const canUpload = hasPermission('gallery.upload');

  const load = useCallback(async ({signal} = {}) => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({page:String(pagination.page),limit:'20'});
    if (query) params.set('q',query);
    if (status) params.set('status',status);
    try {
      const result = await api(`/api/admin/exercises?${params}`,{signal});
      setItems(result.items);
      setPagination(result.pagination);
    } catch (loadError) {
      if (loadError.name !== 'AbortError') setError(loadError.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  },[pagination.page,query,status]);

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
        await api(`/api/admin/exercises/${modal.item.id}`,{method:'PATCH',body:values});
      } else {
        await api('/api/admin/exercises',{method:'POST',body:values});
      }
      notify('success','Exercise saved.');
      setModal(null);
      await load();
    } catch (saveError) {
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  return <section className="admin-exercises-page">
    <div className="admin-page-heading">
      <div><p>Searchable staff exercise catalogue</p><h2>Exercise Library</h2></div>
      {canCreate&&<button className="admin-button admin-button--primary" onClick={() => setModal({item:null})}><Plus size={16}/> Add exercise</button>}
    </div>
    <div className="admin-toolbar">
      <label className="admin-search"><Search size={16}/><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search exercise, body part, or objective"/></label>
      <label className="admin-filter"><SlidersHorizontal size={15}/><select value={status} onChange={(event) => {setStatus(event.target.value);setPagination((current) => ({...current,page:1}))}}><option value="">All visibility</option><option value="published">Published</option><option value="draft">Draft</option></select></label>
      <button className="admin-refresh" onClick={() => load()} disabled={loading} aria-label="Refresh exercise library"><RotateCw size={15}/></button>
    </div>
    {error&&<div className="admin-error-state" role="alert"><strong>Could not load exercises.</strong><span>{error}</span><button className="admin-button admin-button--secondary" onClick={() => load()}>Try again</button></div>}
    {loading&&!error?<div className="admin-loading"><span/> Loading exercise library…</div>:!error&&<>
      {items.length===0
        ? <div className="admin-exercises-empty"><strong>No exercises found</strong><span>Try another search or add an exercise to the library.</span></div>
        : <div className="admin-exercises-grid">{items.map((item) => <article className="admin-exercise-card" key={item.id}>
          {item.image_url
            ? <img className="admin-exercise-card__image" src={item.image_url} alt={`${item.name} demonstration`}/>
            : <div className="admin-exercise-card__image admin-exercise-card__image--empty">No demonstration image</div>}
          <div className="admin-exercise-card__content">
            <header><div><h3>{item.name}</h3><span>{item.body_part} · {item.movement_pattern} · {item.training_objective}</span></div>
              {canEdit&&<button className="admin-exercise-card__edit" onClick={() => setModal({item})}>Edit</button>}
            </header>
            <p className="admin-exercise-card__instructions">{item.instructions}</p>
            {item.demo_video_url&&<a className="admin-exercise-card__video" href={item.demo_video_url} target="_blank" rel="noopener noreferrer">Watch demonstration <ExternalLink size={14}/></a>}
            {(canEdit||item.publication_status==='published')&&<small className={`admin-exercise-card__status admin-exercise-card__status--${item.publication_status}`}>{item.publication_status}</small>}
          </div>
        </article>)}</div>}
      <AdminPagination {...pagination} onChange={(page) => setPagination((current) => ({...current,page}))}/>
    </>}
    {modal&&<FormModal
      title={modal.item?'Edit exercise':'Add exercise'}
      fields={module.fields}
      initial={modal.item||{}}
      onClose={() => setModal(null)}
      onSave={save}
      saving={saving}
      canPublish={canPublish}
      canUpload={canUpload}
    />}
  </section>;
}
