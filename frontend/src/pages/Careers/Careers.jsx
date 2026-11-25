import { useState } from 'react';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import {images} from '../../data/content';
import './Careers.css';
export default function Careers(){
 const [success,setSuccess]=useState(false);const [role,setRole]=useState('');
 const {items:jobs,loading,error}=usePublicCollection('careers');
 function submit(e){e.preventDefault();setSuccess(true);e.currentTarget.reset()}
 return <><PageHero title={<>Do what you love.<br/>Move at work.</>} text="Join a team that believes movement, service and community belong together." image={images.community}/>
 <section className="jobs section"><div className="container"><span className="eyebrow">OPEN POSITIONS</span><PublicContentStatus loading={loading} error={error}/><div className="job-list">{jobs.map((job,i)=><button key={job.id||job.job_title} onClick={()=>{setRole(job.job_title);document.querySelector('.career-form')?.scrollIntoView({behavior:'smooth'})}}><span>{String(i+1).padStart(2,'0')}</span><h2>{job.job_title}</h2><div><small>{job.location} · {job.employment_type}</small><p>{job.description}</p></div><b>Apply →</b></button>)}</div></div></section>
 <section className="career-form section-dark"><div className="container career-form__grid"><div><span className="eyebrow">DEMO APPLICATION</span><h2 className="display">Say hello.</h2></div>{success?<div className="form-success"><h3>Application demo complete.</h3><p>No application was sent to a real server.</p><button className="button" onClick={()=>setSuccess(false)}>Submit another</button></div>:<form onSubmit={submit}><label>Full name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label><label>Phone<input name="phone" type="tel" required/></label><label>Position<select value={role} onChange={e=>setRole(e.target.value)} required><option value="">Select role</option>{jobs.map(job=><option key={job.id||job.job_title}>{job.job_title}</option>)}</select></label><label>Experience<textarea required rows="4"/></label><label>Resume upload<input type="file" accept=".pdf,.doc,.docx"/></label><button className="button button--lime" type="submit">Submit demo application</button></form>}</div></section><CTASection title="Build a career in motion."/></>
}
