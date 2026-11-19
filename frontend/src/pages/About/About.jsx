import { Link } from 'react-router-dom';
import { images } from '../../data/content';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import './About.css';
export default function About(){
 return <><PageHero title={<>Built for movement.<br/>Made for people.</>} text="FITHUB exists to make everyday movement more social, varied and memorable." image={images.community}/>
 <section className="about-story section"><div className="container about-story__grid"><div><span className="eyebrow">THE FITHUB STORY</span><h2 className="display">We grew tired of choosing one kind of active.</h2></div><div><p>So we built a place where a strength session can become a basketball game, a yoga class can become a new friendship, and a family afternoon can become a weekly ritual.</p><Link className="text-link" to="/about/our-story">Read our story →</Link></div></div></section>
 <section className="about-values section-dark"><div className="container"><div className="about-values__head"><span className="eyebrow">OUR PHILOSOPHY</span><h2 className="display">Move with purpose.<br/>Live with energy.</h2></div><div className="value-grid">{[['01','Movement','Find an approach that works for your body and keeps you curious.'],['02','Connection','The right people turn effort into something we want to share.'],['03','Progress','Small wins deserve a place in the spotlight.'],['04','Fun','If it feels alive, we are doing it right.']].map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></div></section>
 <section className="about-team section"><div className="container about-team__grid"><img src={images.training} alt="FITHUB coach with member"/><div><span className="eyebrow">THE PEOPLE</span><h2 className="display">Experts who listen.<br/>People who care.</h2><p>Meet the trainers, physiotherapists, nutritionists, instructors and community team behind the FITHUB experience.</p><Link className="button" to="/about/team">Meet the team</Link></div></div></section><CTASection title="Come feel the difference."/></>;
}
