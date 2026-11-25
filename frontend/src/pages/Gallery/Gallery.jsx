import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import PageHero from '../../components/PageHero/PageHero';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import { images } from '../../data/content';
import './Gallery.css';

export default function Gallery(){
 const [searchParams]=useSearchParams();
 const [filter,setFilter]=useState(()=>searchParams.get('type')==='video'?'All':searchParams.get('type')||'All');
 const [light,setLight]=useState(null);
 const {items:gallery,loading,error}=usePublicCollection('gallery');
 const categories=[...new Set(gallery.map(item=>item.category).filter(Boolean))];
 const visible=gallery.filter(item=>filter==='All'||item.category===filter);
 return <><PageHero title={<>The FITHUB<br/>lifestyle.</>} text="Photos and moments showing movement and community at FITHUB." image={images.community}/><section className="gallery section"><div className="container"><PublicContentStatus loading={loading} error={error}/><div className="gallery-tabs">{['All',...categories].map(category=><button className={filter===category?'active':''} onClick={()=>setFilter(category)} key={category}>{category}</button>)}</div><div className="gallery-grid">{visible.map((item,i)=><button key={item.id||item.title} onClick={()=>setLight(item)}><img src={item.image_url} alt={item.alt_text||item.title} loading="lazy"/><span>{item.category} · {item.caption||item.title}</span></button>)}</div></div></section>{light&&<div className="lightbox" role="dialog" aria-modal="true"><button onClick={()=>setLight(null)} aria-label="Close"><X/></button><img src={light.image_url} alt={light.alt_text||light.title}/><span>{light.category} · {light.caption||light.title}</span></div>}</>
}
