import { Link } from 'react-router-dom';
import PageHero from '../../components/PageHero/PageHero';
import CTASection from '../../components/CTA/CTASection';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import {images} from '../../data/content';
import './SimplePages.css';

export function Story(){return <><PageHero title={<>One idea.<br/>One community.</>} text="FITHUB began with a simple belief: everyday movement should feel bigger, more social and more human." image={images.community}/><section className="simple-page section"><div className="container simple-story"><span className="eyebrow">OUR STORY</span><h2 className="display">A place for every kind of active.</h2><p>Built as a fictional Indian recreation centre concept, FITHUB brings training, sports and social activity into one welcoming destination.</p><div className="milestones">{['2026','The FITHUB concept begins','2027','Community programmes expand','Always','The next move is yours']}</div></div></section><CTASection/></>}

export function Team(){const {items:team,loading,error}=usePublicCollection('team');return <><PageHero title={<>Experts who listen.<br/>People who move.</>} text="Meet the coaches, instructors and professionals behind the FITHUB experience." image={images.training}/><section className="team-page section"><div className="container"><PublicContentStatus loading={loading} error={error}/><div className="team-grid">{team.map((member)=><article key={member.id||member.name}>{member.profile_image&&<img src={member.profile_image} alt={member.name}/>}<h3>{member.name}</h3><span>{member.role}</span><p>{member.specialty||member.bio}</p></article>)}</div></div></section><CTASection/></>}

export function Mission(){return <><PageHero title={<>Movement for<br/>everybody.</>} text="Our mission is to make active, social and confident living easier to reach." image={images.community}/><section className="mission section"><div className="container"><div><span className="eyebrow">MISSION</span><h2 className="display">Bring more people<br/>into movement.</h2></div><div><span className="eyebrow">VISION</span><h2 className="display">Become Agra's<br/>home for active life.</h2></div></div></section><CTASection title="Move with us."/></>}
