import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import PageHero from '../../components/PageHero/PageHero';
import {images} from '../../data/content';
import './Gallery.css';
const gallery=[
 [images.gym,'Fitness','Strength'],[images.basketball,'Sports','Courts'],[images.yoga,'Classes','Studio'],[images.community,'Community','Together'],[images.kids,'Community','Youth'],[images.recreation,'Recreation','Games'],[images.football,'Sports','Field'],[images.training,'Fitness','Coaching'],[images.studio,'Classes','Class']
];
export default function Gallery(){
 const [searchParams]=useSearchParams();
 const [filter,setFilter]=useState(searchParams.get('type')==='video'?'Videos':'All');
 const [light,setLight]=useState(null);
 const videoItems=[
  [images.training,'Videos','Coaching session','https://videos.pexels.com/video-files/3195394/3195394-hd_1920_1080_25fps.mp4'],
  [images.recreation,'Videos','Recovery movement','https://videos.pexels.com/video-files/3195394/3195394-hd_1920_1080_25fps.mp4'],
  [images.yoga,'Videos','Group class','https://videos.pexels.com/video-files/3195394/3195394-hd_1920_1080_25fps.mp4']
 ];
 const visible=gallery.filter(x=>filter==='All'||x[1]===filter);
 const media=filter==='Videos'?videoItems:visible;
 return <><PageHero title={<>The FITHUB<br/>lifestyle.</>} text="Photos and videos showing movement, people and moments from the fictional FITHUB community." image={images.community}/><section className="gallery section"><div className="container"><div className="gallery-tabs">{['All','Fitness','Sports','Recreation','Classes','Community','Videos'].map(x=><button className={filter===x?'active':''} onClick={()=>setFilter(x)} key={x}>{x}</button>)}</div><div className="gallery-grid">{media.map((x,i)=><button key={i} onClick={()=>setLight(x)}><img src={x[0]} alt={x[2]} loading="lazy"/>{x[1]==='Videos'&&<b className="video-play">PLAY · 0{i+1}</b>}<span>{x[1]} · {x[2]}</span></button>)}</div></div></section>{light&&<div className="lightbox" role="dialog" aria-modal="true"><button onClick={()=>setLight(null)} aria-label="Close"><X/></button>{light[1]==='Videos'?<video src={light[3]} poster={light[0]} controls autoPlay playsInline/>:<img src={light[0]} alt={light[2]}/>}<span>{light[1]} · {light[2]}</span></div>}</>
}
