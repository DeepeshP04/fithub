import { useState } from 'react';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import {images} from '../../data/content';
import './Membership.css';
const plans=[
 {name:'Active',price:'Custom',description:'A focused start for gym regulars.',features:['Gym access','Selected activities','Locker access','One demo plan']},
 {name:'All Access',price:'Popular',description:'The full FITHUB rhythm.',features:['Gym & strength','Sports courts','Group classes','Recreation zones','Locker access']},
 {name:'FITHUB Plus',price:'Premium',description:'More priority, more support.',features:['Everything in All Access','Priority bookings','Guest access','Two coaching sessions','Special activities']},
];
export default function Membership(){
 const [open,setOpen]=useState(false);
 return <><PageHero title={<>Find your fit<br/>at FITHUB.</>} text="Choose the level of movement, community and support that fits your life." image={images.community} cta={{label:'Compare memberships',to:'#plans'}}/>
 <section className="plans section" id="plans"><div className="container"><div className="plans__head"><div><span className="eyebrow">MEMBERSHIP OPTIONS</span><h2 className="display">A plan for<br/>your pace.</h2></div><p>All plans are fictional demo offers. Contact FITHUB for current local pricing.</p></div><div className="plan-grid">{plans.map((p,i)=><article className={i===1?'featured':''} key={p.name}><span>{i===1?'MOST POPULAR':'DEMO PLAN'}</span><h3>{p.name}</h3><strong>{p.price}</strong><p>{p.description}</p><ul>{p.features.map(x=><li key={x}>{x}</li>)}</ul><a className="button button--lime" href="/contact">Enquire now</a></article>)}</div></div></section>
 <section className="plan-compare section-dark"><div className="container"><button className="compare-toggle" onClick={()=>setOpen(!open)}>{open?'Hide comparison':'Compare memberships'} <b>{open?'−':'+'}</b></button>{open&&<div className="compare-table"><table><thead><tr><th>Benefit</th>{plans.map(p=><th key={p.name}>{p.name}</th>)}</tr></thead><tbody>{[['Gym floor','✓','✓','✓'],['Sports courts','—','✓','✓'],['Group classes','—','✓','✓'],['Priority booking','—','—','✓'],['Coaching','—','—','✓']].map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>}</div></section>
 <section className="membership-faq section"><div className="container"><span className="eyebrow">MEMBERSHIP FAQ</span><h2 className="display">Good to know.</h2><div className="simple-faq">{['Can I visit before joining?','Are group classes included?','Can I pause a membership?'].map((q,i)=><details key={q}><summary>{q}</summary><p>These are example answers for the fictional FITHUB demo. In a live offer, this information would reflect the centre’s actual terms.</p></details>)}</div></div></section><CTASection title="Make the first move."/></>
}
