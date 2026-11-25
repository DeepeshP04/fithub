import { useState } from 'react';
import { Phone,Mail,MapPin,Clock,MessageCircle,Navigation } from 'lucide-react';
import PageHero from '../../components/PageHero/PageHero';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import { usePublicSettings } from '../../contexts/PublicSettingsContext';
import { api } from '../../lib/api';
import {images} from '../../data/content';
import './Contact.css';

function formatTime(value) {
 const [hour,minute]=value.split(':').map(Number);
 return new Date(1970,0,1,hour,minute).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
}

export default function Contact(){
 const {settings,loading,error}=usePublicSettings();
 const [success,setSuccess]=useState(false);const [submitError,setSubmitError]=useState('');const [submitting,setSubmitting]=useState(false);
 const phone=settings?.phone||'+91 98765 43210';const email=settings?.email||'hello@fithubdemo.com';
 const address=settings?.address||'Agra, India · Demo address';const phoneLink=phone.replace(/[^\d+]/g,'');
 const openingHours=settings?.opening_hours||[];
 const mapUrl=typeof settings?.maps_url==='string'&&/^https?:\/\//i.test(settings.maps_url)?settings.maps_url:'';
 async function submit(e){e.preventDefault();setSubmitError('');setSubmitting(true);const form=e.currentTarget;const values=Object.fromEntries(new FormData(form).entries());try{await api('/api/public/contact-submissions',{method:'POST',body:values});setSuccess(true);form.reset()}catch(error){setSubmitError(error.message)}finally{setSubmitting(false)}}
 return <><PageHero title="Come on in." text={address} image={images.recreation}/>
 <section className="contact section"><PublicContentStatus loading={loading} error={error}/><div className="container contact__grid"><aside><span className="eyebrow">FIND {settings?.business_name?.toUpperCase()||'FITHUB'}</span><div className="contact-info"><a href={`tel:${phoneLink}`}><Phone/><span>Phone<strong>{phone}</strong></span></a><a href={`mailto:${email}`}><Mail/><span>Email<strong>{email}</strong></span></a><div><MapPin/><span>Location<strong>{address}</strong></span></div><div><Clock/><span>Opening hours<strong>{openingHours.length?openingHours.map((item)=><span key={item.day}>{item.day}: {item.closed?'Closed':`${formatTime(item.opening_time)} – ${formatTime(item.closing_time)}`}</span>):'Hours not available'}</strong></span></div></div><div className="quick-contact"><a href={`tel:${phoneLink}`}><Phone/>Call</a><a href={`https://wa.me/${phoneLink.replace(/\D/g,'')}`}><MessageCircle/>WhatsApp</a><a href={mapUrl||'#map'} target={mapUrl?'_blank':undefined} rel={mapUrl?'noreferrer':undefined}><Navigation/>Directions</a></div></aside>
 <div>{success?<div className="contact-success"><span className="eyebrow">MESSAGE RECEIVED</span><h2 className="display">Thanks for reaching out.</h2><p>Your enquiry is now available in the FITHUB admin inbox.</p><button className="button" onClick={()=>setSuccess(false)}>Send another message</button></div>:<form className="contact-form" onSubmit={submit}><span className="eyebrow">SEND A MESSAGE</span><div className="form-grid"><label>Name<input required name="name"/></label><label>Phone<input required name="phone" type="tel"/></label><label>Email<input required name="email" type="email"/></label><label>Interested in<select name="enquiry_type"><option>Membership</option><option>Fitness & gym</option><option>Personal coaching</option><option>Physiotherapy</option><option>Rehab & recovery</option><option>Sports nutrition</option><option>Sports</option><option>Kids & youth</option></select></label><label className="full">Message<textarea required name="message" rows="5"/></label></div>{submitError&&<p className="contact-submit-error" role="alert">{submitError}</p>}<button className="button button--lime" type="submit" disabled={submitting}>{submitting?'Sending…':'Send message'}</button></form>}</div></div></section>
 <section className="map" id="map"><div className="map-placeholder"><MapPin/><strong>{settings?.business_name||'FITHUB'}</strong><span>{address}</span>{mapUrl&&<a href={mapUrl} target="_blank" rel="noreferrer">Open directions</a>}</div></section></>
}
