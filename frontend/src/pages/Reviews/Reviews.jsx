import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import {images} from '../../data/content';
import './Reviews.css';
export default function Reviews(){
 const {items:stories,loading,error}=usePublicCollection('testimonials');
 return <><PageHero title={<>Good energy.<br/>Real progress.</>} text="Fictional member stories inspired by the kind of community FITHUB wants to build." image={images.community}/>
 <section className="stories section"><div className="container"><PublicContentStatus loading={loading} error={error}/><div className="stories-grid">{stories.map((story,i)=><article className={story.featured?'story-feature':''} key={story.id||story.member_name}><span>{'★'.repeat(Math.max(0,Math.min(5,Number(story.rating)||0)))}</span><blockquote>“{story.review}”</blockquote><p><strong>{story.member_name}</strong><small>{story.related_service}</small></p></article>)}</div></div></section>
 <section className="story-journey section-dark"><div className="container"><img src={images.training} alt="Member training with coach"/><div><span className="eyebrow">MEMBER JOURNEY</span><h2 className="display">From curious<br/>to committed.</h2><p>A fictional FITHUB member finds confidence through personal coaching, a weekly class and new friendships on court.</p></div></div></section><CTASection title="Be part of the community."/></>
}
