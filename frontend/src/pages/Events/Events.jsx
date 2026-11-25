import { useState } from 'react';
import { X } from 'lucide-react';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import {images} from '../../data/content';
import './Events.css';
export default function Events(){
 const [active,setActive]=useState(null);
 const {items:events,loading,error}=usePublicCollection('events');
 const {items:gallery,loading:galleryLoading,error:galleryError}=usePublicCollection('gallery');
 const formatDate=(date)=>date?new Date(date).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}):'Date to be announced';
 return <><PageHero title={<>There’s always<br/>more on.</>} text="Tournaments, challenges, workshops and community days keep the week moving." image={images.basketball}/>
 <section className="events-list section"><div className="container"><span className="eyebrow">UPCOMING EVENTS</span><PublicContentStatus loading={loading} error={error}/><div className="events-grid">{events.map((event,i)=><button key={event.id||event.slug} onClick={()=>setActive(event)} className={i===0?'event-feature':''}><img src={event.cover_image||images.community} alt=""/><div><span>{formatDate(event.start_date)} · {event.category}</span><h2>{event.title}</h2><p>{event.description}</p><b>View details →</b></div></button>)}</div></div></section>
 {active&&<div className="event-modal" role="dialog" aria-modal="true"><button className="event-modal__close" onClick={()=>setActive(null)} aria-label="Close"><X/></button><img src={active.cover_image||images.community} alt=""/><div><span className="eyebrow">{formatDate(active.start_date)} · {active.category}</span><h2 className="display">{active.title}</h2><p>{active.description}</p>{active.location&&<p>{active.location}</p>}{active.registration_info&&<p>{active.registration_info}</p>}<a className="button button--lime" href={active.cta_destination||'/contact'}>{active.cta_label||'Register interest'}</a></div></div>}
 <section className="past-gallery section-dark"><div className="container"><span className="eyebrow">PAST MOMENTS</span><PublicContentStatus loading={galleryLoading} error={galleryError}/><div className="past-grid">{gallery.slice(0,4).map((item,i)=><img src={item.image_url} alt={item.alt_text||item.title||`FITHUB event ${i+1}`} key={item.id||item.image_url}/>)}</div></div></section><CTASection/></>
}
