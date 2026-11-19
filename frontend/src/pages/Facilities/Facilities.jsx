import { Link } from 'react-router-dom';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import {images} from '../../data/content';
import './Facilities.css';
export default function Facilities(){
 const zones=[['01','Strength & Free Weights','/facilities/gym-floor',images.gym],['02','Sports Courts','/facilities/sports-courts',images.basketball],['03','Group Studios','/facilities/studios',images.yoga],['04','Recreation Zones','/facilities/recreation',images.recreation]];
 return <><PageHero title={<>Built to<br/>move you.</>} text="A considered mix of performance spaces, recovery areas, nutrition support and places to reset." image={images.gym} cta={{label:'Explore memberships',to:'/membership'}}/><nav className="facility-nav container"><a href="#zones">Explore zones</a><a href="#amenities">Amenities</a></nav><section className="facility-zones section" id="zones"><div className="container">{zones.map(([n,title,path,img])=><Link className="facility-zone" to={path} key={n}><span>{n}</span><h2 className="display">{title}</h2><img src={img} alt={title}/><b>Explore zone →</b></Link>)}</div></section><section className="amenities section-dark" id="amenities"><div className="container"><span className="eyebrow">MORE OF WHAT YOU NEED</span><div className="amenity-grid">{['Changing rooms','Lockers','Recovery lounge','Nutrition café','Parking','Accessibility'].map((x,i)=><article key={x}><span>0{i+1}</span><h3>{x}</h3></article>)}</div></div></section><CTASection title="Find your next level."/></>
}
