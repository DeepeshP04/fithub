import { Routes,Route,useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import ScrollControls from './components/ScrollControls/ScrollControls';
import Home from './pages/Home/Home';
import About from './pages/About/About';
import {Story,Team,Mission} from './pages/Generic/SimplePages';
import Services from './pages/Services/Services';
import InnerPage from './pages/Generic/InnerPage';
import Facilities from './pages/Facilities/Facilities';
import Membership from './pages/Membership/Membership';
import Events from './pages/Events/Events';
import Reviews from './pages/Reviews/Reviews';
import Careers from './pages/Careers/Careers';
import Contact from './pages/Contact/Contact';
import FAQPage from './pages/FAQ/FAQ';
import Gallery from './pages/Gallery/Gallery';
import NotFound from './pages/NotFound/NotFound';
import AdminRouter from './pages/Admin/AdminRouter';
import { PublicSettingsProvider } from './contexts/PublicSettingsContext';

function ScrollReset(){const {pathname}=useLocation();useEffect(()=>{window.scrollTo(0,0);document.title='FITHUB — Move. Play. Belong.'},[pathname]);return null}
export default function App(){
 const {pathname}=useLocation();
 if(pathname.startsWith('/admin'))return <><ScrollReset/><Routes><Route path="/admin/*" element={<AdminRouter/>}/></Routes></>;
 return <PublicSettingsProvider><ScrollReset/><Header/><main><Routes>
  <Route path="/" element={<Home/>}/>
  <Route path="/about" element={<About/>}/><Route path="/about/our-story" element={<Story/>}/><Route path="/about/team" element={<Team/>}/><Route path="/about/mission" element={<Mission/>}/>
  <Route path="/services" element={<Services/>}/><Route path="/services/:slug" element={<InnerPage/>}/>
  <Route path="/facilities" element={<Facilities/>}/><Route path="/facilities/:slug" element={<Facilities/>}/>
  <Route path="/membership" element={<Membership/>}/><Route path="/events" element={<Events/>}/><Route path="/reviews" element={<Reviews/>}/><Route path="/careers" element={<Careers/>}/><Route path="/contact" element={<Contact/>}/><Route path="/faq" element={<FAQPage/>}/><Route path="/gallery" element={<Gallery/>}/>
  <Route path="*" element={<NotFound/>}/>
  <Route path="/admin/*" element={<AdminRouter/>}/>
 </Routes></main><Footer/><ScrollControls/></PublicSettingsProvider>
}
