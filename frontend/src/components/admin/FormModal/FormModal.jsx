import { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { api } from '../../../lib/api';
import './FormModal.css';

function initialValue(field,initial){
  if(initial[field.name]!==undefined&&initial[field.name]!==null)return initial[field.name];
  if(field.type==='boolean')return field.name==='is_active'?true:false;
  if(field.name==='publication_status')return 'draft';
  if(field.name==='status')return field.options?.includes('new')?'new':field.options?.[0]||'';
  if(field.type==='json')return [];
  return '';
}

export default function FormModal({ title, fields, initial={}, onClose, onSave, saving, canPublish, canUpload }) {
  const [values,setValues]=useState(()=>Object.fromEntries(fields.map((field)=>[field.name,initialValue(field,initial)])));
  const [error,setError]=useState('');
  const [uploading,setUploading]=useState('');
  const setField=(name,value)=>setValues((current)=>({...current,[name]:value}));

  async function uploadImage(field,event){
    const file=event.target.files?.[0];
    if(!file)return;
    setUploading(field.name);setError('');
    try {
      const form=new FormData();form.append('image',file);
      const result=await api('/api/uploads',{method:'POST',body:form});
      setField(field.name,result.url);
    } catch (uploadError) { setError(uploadError.message); }
    finally { setUploading('');event.target.value=''; }
  }

  async function submit(event){
    event.preventDefault();setError('');
    const payload={};
    try{
      for(const field of fields){
        if(field.name==='publication_status'&&!canPublish){
          if(!initial.id)payload[field.name]='draft';
          continue;
        }
        const value=values[field.name];
        if(field.omitIfEmpty&&(value===''||value===null||value===undefined))continue;
        if(field.type==='json'){
          if(typeof value==='string')payload[field.name]=value.trim()?JSON.parse(value):[];
          else payload[field.name]=value;
        }else if(field.type==='boolean')payload[field.name]=Boolean(value);
        else if(field.type==='number')payload[field.name]=value===''?null:Number(value);
        else payload[field.name]=value===''?null:value;
      }
      await onSave(payload);
    }catch(saveError){setError(saveError.message||'Unable to save this record.');}
  }

  return <div className="admin-dialog-backdrop" role="presentation" onMouseDown={(event)=>event.target===event.currentTarget&&!saving&&onClose()}>
    <section className="admin-form-modal" role="dialog" aria-modal="true" aria-labelledby="form-modal-title">
      <header><div><small>FITHUB CONTENT</small><h2 id="form-modal-title">{title}</h2></div><button onClick={onClose} aria-label="Close form"><X/></button></header>
      <form onSubmit={submit}><div className="admin-form-modal__fields">
        {fields.map((field)=>{
          const value=field.type==='json'&&typeof values[field.name]!=='string'?JSON.stringify(values[field.name]??[],null,2):values[field.name]??'';
          const disabled=field.name==='publication_status'&&!canPublish;
          return <label key={field.name} className={field.type==='textarea'||field.type==='json'?'admin-field--wide':''}>
            <span>{field.label}{field.required&&<b> *</b>}</span>
            {field.type==='textarea'||field.type==='json'
              ? <textarea rows={field.type==='json'?4:3} value={value} required={field.required} maxLength={field.max} onChange={(e)=>setField(field.name,e.target.value)} placeholder={field.type==='json'?'Valid JSON, e.g. ["First","Second"]':''}/>
              : field.type==='select'
                ? <select required={field.required} disabled={disabled} value={value||''} onChange={(e)=>setField(field.name,e.target.value)}>{(disabled?field.options.filter((option)=>option==='draft'):field.options).map((option)=><option value={option} key={option}>{option.replaceAll('_',' ')}</option>)}</select>
                : field.type==='boolean'
                  ? <span className="admin-switch"><input type="checkbox" checked={Boolean(value)} onChange={(e)=>setField(field.name,e.target.checked)}/><small>{value?'Enabled':'Disabled'}</small></span>
                  : <input type={field.type==='slug'?'text':field.type} required={field.required} value={value} disabled={disabled} onChange={(e)=>setField(field.name,e.target.value)} maxLength={field.max}/>}
            {field.name==='image_url'&&canUpload&&<span className="admin-image-upload"><Upload size={15}/><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e)=>uploadImage(field,e)}/>{uploading===field.name?'Uploading…':'Upload image (JPEG, PNG, WebP, AVIF · 5 MB max)'}</span>}
            {['image_url','cover_image','profile_image'].includes(field.name)&&value&&<img className="admin-form-preview" src={value} alt="Image preview"/>}
          </label>;
        })}
      </div>
      {error&&<p className="admin-form-error" role="alert">{error}</p>}
      <footer><button type="button" className="admin-button admin-button--secondary" onClick={onClose} disabled={saving}>Cancel</button><button type="submit" className="admin-button admin-button--primary" disabled={saving||Boolean(uploading)}>{saving?'Saving…':'Save changes'}</button></footer>
      </form>
    </section>
  </div>;
}
