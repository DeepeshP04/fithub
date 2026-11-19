import { Link } from 'react-router-dom';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import { services,images } from '../../data/content';
import './Services.css';
export default function Services(){return <><PageHero title={<>Find your way<br/>to move.</>} text="Every person has their own kind of active. Find yours under one roof." image={images.hero} cta={{label:'Take a look inside',to:'/facilities'}}/><section className="service-index section"><div className="container">{services.map((item,i)=><Link className="service-index__item" to={`/services/${item.slug}`} key={item.slug}><span>0{i+1}</span><h2 className="display">{item.title}</h2><p>{item.text}</p><img src={item.image} alt="" loading="lazy"/><b>→</b></Link>)}</div></section><CTASection/></>}
