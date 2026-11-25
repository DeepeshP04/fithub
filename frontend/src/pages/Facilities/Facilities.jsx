import { Link, useParams } from 'react-router-dom';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import { images } from '../../data/content';
import './Facilities.css';

function asArray(value) {
 if(Array.isArray(value))return value;
 if(typeof value==='string'){try{const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed:[]}catch{return []}}
 return [];
}

function facilityImage(item) {
 const [image]=asArray(item.images);
 if(image)return typeof image==='string'?image:image.url||image.src||images.gym;
 const slug=item.slug.toLowerCase();
 if(slug.includes('court')||slug.includes('sport'))return images.basketball;
 if(slug.includes('studio')||slug.includes('yoga'))return images.yoga;
 if(slug.includes('recreation'))return images.recreation;
 if(slug.includes('recovery'))return images.training;
 return images.gym;
}

export default function Facilities(){
 const {slug}=useParams();
 const {items:facilities,loading,error}=usePublicCollection('facilities');
 const selected=facilities.find(item=>item.slug===slug);
 const amenities=[...new Set(facilities.flatMap(item=>asArray(item.amenities)))];
 return <><PageHero title={selected?selected.name:<>Built to<br/>move you.</>} text={selected?selected.description:"A considered mix of performance spaces, recovery areas and places to reset."} image={selected?facilityImage(selected):images.gym} cta={{label:'Explore memberships',to:'/membership'}}/>
 <nav className="facility-nav container"><Link to="/facilities">Explore facilities</Link><a href="#amenities">Amenities</a></nav>
 <section className="facility-zones section" id="zones"><div className="container">
  {slug&&selected&&<p><Link className="text-link" to="/facilities">← All facilities</Link></p>}
  <PublicContentStatus loading={loading} error={error}/>
  {selected?<article className="facility-zone facility-zone--detail"><span>{String(selected.display_order||1).padStart(2,'0')}</span><h2 className="display">{selected.name}</h2><img src={facilityImage(selected)} alt={selected.name}/><div><p>{selected.description}</p><p>{selected.availability}</p>{selected.capacity&&<p>Capacity: {selected.capacity}</p>}{asArray(selected.equipment_list).length>0&&<p>Equipment: {asArray(selected.equipment_list).join(', ')}</p>}</div></article>:
   facilities.map((item,i)=><Link className="facility-zone" to={`/facilities/${item.slug}`} key={item.id||item.slug}><span>{String(item.display_order||i+1).padStart(2,'0')}</span><h2 className="display">{item.name}</h2><img src={facilityImage(item)} alt={item.name} loading="lazy"/><b>Explore zone →</b></Link>)}
 </div></section>
 <section className="amenities section-dark" id="amenities"><div className="container"><span className="eyebrow">MORE OF WHAT YOU NEED</span><div className="amenity-grid">
  {amenities.map((amenity,i)=><article key={amenity}><span>{String(i+1).padStart(2,'0')}</span><h3>{amenity}</h3></article>)}
 </div></div></section><CTASection title="Find your next level."/></>
}
