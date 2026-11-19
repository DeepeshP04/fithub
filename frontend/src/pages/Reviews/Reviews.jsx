import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import {images} from '../../data/content';
import './Reviews.css';
export default function Reviews(){
 const stories=[['“FITHUB made consistency feel possible.”','Ananya S.','All Access'],['“My first team sport in years—and now I never miss a week.”','Kabir R.','Sports & community'],['“The kids come home asking for the next class.”','Meera & family','FITHUB families']];
 return <><PageHero title={<>Good energy.<br/>Real progress.</>} text="Fictional member stories inspired by the kind of community FITHUB wants to build." image={images.community}/>
 <section className="stories section"><div className="container stories-grid">{stories.map((s,i)=><article className={i===1?'story-feature':''} key={s[1]}><span>★★★★★</span><blockquote>{s[0]}</blockquote><p><strong>{s[1]}</strong><small>{s[2]}</small></p></article>)}</div></section>
 <section className="story-journey section-dark"><div className="container"><img src={images.training} alt="Member training with coach"/><div><span className="eyebrow">MEMBER JOURNEY</span><h2 className="display">From curious<br/>to committed.</h2><p>A fictional FITHUB member finds confidence through personal coaching, a weekly class and new friendships on court.</p></div></div></section><CTASection title="Be part of the community."/></>
}
