import { useState } from 'react';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import {images} from '../../data/content';
import './Membership.css';
function asArray(value){if(Array.isArray(value))return value;if(typeof value==='string'){try{const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed:[]}catch{return []}}return []}
export default function Membership(){
 const [open,setOpen]=useState(false);
 const {items:plans,loading,error}=usePublicCollection('memberships');
 const {items:faqs,loading:faqLoading,error:faqError}=usePublicCollection('faqs');
 const benefits=[...new Set(plans.flatMap(plan=>[...asArray(plan.benefits),...asArray(plan.facilities_included),...asArray(plan.services_included)]))];
 const membershipFaqs=faqs.filter((faq)=>/membership|plan|payment/i.test(faq.category||''));
 return <><PageHero title={<>Find your fit<br/>at FITHUB.</>} text="Choose the level of movement, community and support that fits your life." image={images.community} cta={{label:'Compare memberships',to:'#plans'}}/>
 <section className="plans section" id="plans"><div className="container"><div className="plans__head"><div><span className="eyebrow">MEMBERSHIP OPTIONS</span><h2 className="display">A plan for<br/>your pace.</h2></div><p>Contact FITHUB to confirm current availability and pricing.</p></div><PublicContentStatus loading={loading} error={error}/><div className="plan-grid">{plans.map((p,i)=><article className={p.is_featured?'featured':''} key={p.id||p.slug}><span>{p.is_featured?'MOST POPULAR':'MEMBERSHIP'}</span><h3>{p.name}</h3><strong>{p.price==null?'Contact us':`₹${Number(p.price).toLocaleString('en-IN')}`}</strong><p>{p.description}</p><ul>{[...asArray(p.benefits),...asArray(p.facilities_included),...asArray(p.services_included)].map(x=><li key={x}>{x}</li>)}</ul><a className="button button--lime" href="/contact">{p.cta_label||'Enquire now'}</a></article>)}</div></div></section>
 <section className="plan-compare section-dark"><div className="container"><button className="compare-toggle" onClick={()=>setOpen(!open)}>{open?'Hide comparison':'Compare memberships'} <b>{open?'−':'+'}</b></button>{open&&<div className="compare-table"><table><thead><tr><th>Benefit</th>{plans.map(p=><th key={p.id||p.slug}>{p.name}</th>)}</tr></thead><tbody>{benefits.map(benefit=><tr key={benefit}><td>{benefit}</td>{plans.map(plan=>{const included=[...asArray(plan.benefits),...asArray(plan.facilities_included),...asArray(plan.services_included)].includes(benefit);return <td key={plan.id||plan.slug}>{included?'✓':'—'}</td>})}</tr>)}</tbody></table></div>}</div></section>
 <section className="membership-faq section"><div className="container"><span className="eyebrow">MEMBERSHIP FAQ</span><h2 className="display">Good to know.</h2><PublicContentStatus loading={faqLoading} error={faqError}/><div className="simple-faq">{membershipFaqs.map((faq)=><details key={faq.id||faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></div></section><CTASection title="Make the first move."/></>
}
