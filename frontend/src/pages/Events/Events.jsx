import { useState } from 'react';
import { X } from 'lucide-react';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import {images} from '../../data/content';
import './Events.css';
export default function Events(){
 const events=[['18 Nov','Tournament','Saturday Slam',images.basketball,'Team basketball for recreational and competitive players.'],['22 Nov','Challenge','FITHUB Fit Challenge',images.training,'A team-based workout challenge built around shared effort.'],['29 Nov','Youth','Youth Open Day',images.kids,'Age-group games, skills and friendly community play.'],['06 Dec','Workshop','Move & Recover',images.yoga,'Mobility, breathing and recovery concepts for every body.']];
 const [active,setActive]=useState(null);
 return <><PageHero title={<>There’s always<br/>more on.</>} text="Tournaments, challenges, workshops and community days keep the week moving." image={images.basketball}/>
 <section className="events-list section"><div className="container"><span className="eyebrow">UPCOMING · DEMO CALENDAR</span><div className="events-grid">{events.map((e,i)=><button key={e[2]} onClick={()=>setActive(e)} className={i===0?'event-feature':''}><img src={e[3]} alt=""/><div><span>{e[0]} · {e[1]}</span><h2>{e[2]}</h2><p>{e[4]}</p><b>View details →</b></div></button>)}</div></div></section>
 {active&&<div className="event-modal" role="dialog" aria-modal="true"><button className="event-modal__close" onClick={()=>setActive(null)} aria-label="Close"><X/></button><img src={active[3]} alt=""/><div><span className="eyebrow">{active[0]} · {active[1]}</span><h2 className="display">{active[2]}</h2><p>{active[4]}</p><a className="button button--lime" href="/contact">Register interest</a></div></div>}
 <section className="past-gallery section-dark"><div className="container"><span className="eyebrow">PAST MOMENTS</span><div className="past-grid">{[images.community,images.football,images.kids,images.recreation].map((x,i)=><img src={x} alt={`Past FITHUB event ${i+1}`} key={x}/>)}</div></div></section><CTASection/></>
}
