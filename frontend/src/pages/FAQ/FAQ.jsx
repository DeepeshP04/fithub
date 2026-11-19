import { useState } from 'react';
import PageHero from '../../components/PageHero/PageHero';
import FAQAccordion from '../../components/FAQ/FAQAccordion';
import {images} from '../../data/content';
import './FAQ.css';
const groups={
 General:[['What are the opening hours?','FITHUB is a demo centre open daily from 6 AM to 10 PM.'],['Can I visit before becoming a member?','Yes. A membership enquiry or centre visit can help you decide whether FITHUB fits your routine.'],['Where is FITHUB located?','The fictional demo location is Agra, India.']],
 Memberships:[['Do memberships include all activities?','Benefits vary by plan. All Access and FITHUB Plus include broader facility access.'],['Can I change plans?','In a live offer, plan changes would follow the centre’s membership terms.']],
 Gym:[['Do you offer trial sessions?','Yes, a demo trial or introductory session can be arranged.'],['What should I bring for my first visit?','Comfortable clothes, training shoes and a water bottle are a good start.'],['Are trainers available?','Coach support is available across gym, training and selected group sessions.']],
 Sports:[['How do I book sports facilities?','Demo bookings can begin through the contact or membership enquiry form.'],['Can beginners join?','Yes. Sessions and games can be adapted for different starting levels.']],
 Classes:[['Are group classes beginner-friendly?','Most demo classes are designed to have beginner and experienced options.']],
 'Kids & Youth':[['Can children join?','Yes, subject to the specific age and ability requirements of each demo programme.']],
 Facilities:[['Is parking available?','The fictional facility information includes parking and accessibility.']],
 Bookings:[['Can I reserve personal training?','Yes. Personal training enquiries can be made through the contact form.']],
 Events:[['How do I register for events?','Use the event detail action or submit an interest form.']]
};
export default function FAQPage(){
 const [category,setCategory]=useState('General');const [search,setSearch]=useState('');
 const items=groups[category].map(([q,a])=>({q,a}));
 return <><PageHero title="Good questions." text="Find helpful answers about the FITHUB experience." image={images.studio}/><section className="faq-page section"><div className="container faq-layout"><aside>{Object.keys(groups).map(x=><button className={category===x?'active':''} onClick={()=>setCategory(x)} key={x}>{x}</button>)}</aside><main><div className="faq-search"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="SEARCH QUESTIONS" aria-label="Search questions"/></div><FAQAccordion items={items} search={search}/></main></div></section></>
}
