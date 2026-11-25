import { useState } from 'react';
import PageHero from '../../components/PageHero/PageHero';
import FAQAccordion from '../../components/FAQ/FAQAccordion';
import PublicContentStatus from '../../components/PublicContentStatus/PublicContentStatus';
import usePublicCollection from '../../hooks/usePublicCollection';
import {images} from '../../data/content';
import './FAQ.css';

export default function FAQPage(){
 const [category,setCategory]=useState('');
 const [search,setSearch]=useState('');
 const {items:faqs,loading,error}=usePublicCollection('faqs');
 const categories=[...new Set(faqs.map(item=>item.category).filter(Boolean))];
 const activeCategory=categories.includes(category)?category:categories[0];
 const items=faqs.filter(item=>item.category===activeCategory).map(item=>({q:item.question,a:item.answer}));
 return <><PageHero title="Good questions." text="Find helpful answers about the FITHUB experience." image={images.studio}/><section className="faq-page section"><div className="container faq-layout"><aside>{categories.map(item=><button className={activeCategory===item?'active':''} onClick={()=>setCategory(item)} key={item}>{item}</button>)}</aside><main><PublicContentStatus loading={loading} error={error}/><div className="faq-search"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="SEARCH QUESTIONS" aria-label="Search questions"/></div><FAQAccordion items={items} search={search}/></main></div></section></>
}
