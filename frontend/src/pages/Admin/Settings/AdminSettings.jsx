import { useEffect,useState } from 'react';
import { api } from '../../../lib/api';
import './AdminSettings.css';
const fields=[
 ['business_name','Business name','text'],['logo_url','Logo URL','url'],['phone','Phone','tel'],['email','Email','email'],
 ['address','Address','text'],['maps_url','Google Maps URL','url'],['announcement_text','Announcement bar','text'],
 ['cta_text','Primary CTA','text'],['seo_title','Default SEO title','text'],['seo_description','Default SEO description','textarea'],
 ['footer_text','Footer details','textarea'],['social_links','Social links (JSON)','json'],['opening_hours','Operating hours (JSON)','json'],
];
const jsonFields=new Set(['social_links','opening_hours']);
const notify=(type,message)=>window.dispatchEvent(new CustomEvent('fithub-admin-toast',{detail:{type,message}}));
export default function AdminSettings(){
 const [values,setValues]=useState(null);const [error,setError]=useState('');const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);
 useEffect(()=>{let mounted=true;api('/api/admin/settings').then((settings)=>{if(mounted)setValues(settings||{})}).catch((e)=>{if(mounted)setError(e.message)}).finally(()=>{if(mounted)setLoading(false)});return()=>{mounted=false}},[]);
 async function save(event){event.preventDefault();setError('');setSaving(true);try{
   const payload={};
    for(const [name] of fields){const value=values[name];payload[name]=jsonFields.has(name)?(typeof value==='string'?JSON.parse(value):value):value||null}
   await api('/api/admin/settings',{method:'PUT',body:payload});notify('success','Website settings updated.');
  }catch(e){setError(e instanceof SyntaxError?'Enter valid JSON for social links and operating hours.':e.message)}
  finally{setSaving(false)}
 }
 if(loading)return <div className="admin-loading"><span/> Loading website settings…</div>;
 if(error&&!values)return <div className="admin-error-state"><strong>Could not load website settings.</strong><span>{error}</span></div>;
 return <section className="admin-settings-page">
  <div className="admin-page-heading"><div><p>Business profile and public website details</p><h2>Website settings</h2></div></div>
  <form onSubmit={save} className="admin-settings-form"><div className="admin-settings-form__intro"><strong>Public-facing information</strong><span>Changes are stored in the FITHUB database. Social links and times use JSON.</span></div><div className="admin-settings-fields">{fields.map(([name,label,type])=>{
    const value=values?.[name];
    return <label key={name} className={type==='textarea'||type==='json'?'admin-settings-wide':''}><span>{label}</span>{type==='textarea'||type==='json'?<textarea rows={type==='json'?7:3} value={type==='json'&&typeof value!=='string'?JSON.stringify(value??(name==='opening_hours'?[]:{}),null,2):value??''} onChange={(e)=>setValues((current)=>({...current,[name]:e.target.value}))} placeholder={type==='json'?'Valid JSON':''}/>:<input type={type} value={value??''} onChange={(e)=>setValues((current)=>({...current,[name]:e.target.value}))}/>}</label>
  })}</div>{error&&<p className="admin-form-error" role="alert">{error}</p>}<footer><button className="admin-button admin-button--primary" disabled={saving}>{saving?'Saving…':'Save settings'}</button></footer></form>
 </section>;
}
