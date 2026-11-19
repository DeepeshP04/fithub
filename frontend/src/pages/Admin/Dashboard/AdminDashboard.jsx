import { useEffect,useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, Building2, CalendarDays, Images, MessageSquare, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api';
import { useAdminAuth } from '../../../components/admin/auth/AdminAuthContext';
import './AdminDashboard.css';

const cards=[
 ['Services','services','/admin/services',Sparkles,'services.view'],
 ['Facilities','facilities','/admin/facilities',Building2,'facilities.view'],
 ['Gallery images','galleryImages','/admin/gallery',Images,'gallery.view'],
 ['Active plans','activeMemberships','/admin/memberships',Users,'memberships.view'],
 ['Upcoming events','upcomingEvents','/admin/events',CalendarDays,'events.view'],
 ['New enquiries','pendingEnquiries','/admin/contact-submissions',MessageSquare,'enquiries.view'],
 ['Open vacancies','openJobs','/admin/careers',BriefcaseBusiness,'careers.view'],
];
const formatDate=(date)=>date?new Date(date).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'';

export default function AdminDashboard(){
 const [data,setData]=useState(null);const [error,setError]=useState('');const [loading,setLoading]=useState(true);
 const {hasPermission}=useAdminAuth();
 useEffect(()=>{let mounted=true;api('/api/admin/dashboard').then((result)=>{if(mounted)setData(result)}).catch((requestError)=>{if(mounted)setError(requestError.message)}).finally(()=>{if(mounted)setLoading(false)});return()=>{mounted=false}},[]);
 if(loading)return <div className="admin-loading"><span/> Loading dashboard…</div>;
 if(error)return <div className="admin-error-state"><strong>Dashboard data is unavailable.</strong><span>{error}</span><button className="admin-button admin-button--secondary" onClick={()=>window.location.reload()}>Reload dashboard</button></div>;
 const metrics=data.metrics;
 return <section className="admin-dashboard">
  <div className="admin-welcome"><div><p>FITHUB OPERATIONS</p><h2>Your centre,<br/>at a glance.</h2><span>Live content and activity from the management database.</span></div><div className="admin-welcome__badge">CONTROL<br/>ROOM <b>8</b></div></div>
  <div className="admin-metric-grid">{cards.filter(([, , , ,permission])=>hasPermission(permission)).map(([label,key,path,Icon])=><Link className="admin-metric" to={path} key={key}><span className="admin-metric__icon"><Icon size={17}/></span><small>{label}</small><strong>{metrics[key]??0}</strong><ArrowUpRight className="admin-metric__arrow" size={16}/></Link>)}</div>
  <div className="admin-dashboard__columns">
   <section className="admin-panel"><header><div><small>CONTENT & SECURITY</small><h3>Recent activity</h3></div>{hasPermission('logs.view')&&<Link to="/admin/activity">View log <ArrowUpRight size={14}/></Link>}</header>
    {data.recentActivity.length?<div className="admin-activity-list">{data.recentActivity.map((item)=><article key={item.id}><span className="admin-activity-dot"/><div><strong>{item.action.replaceAll('.',' · ')}</strong><small>{item.actor||'Former admin'} · {item.entity_type||'system'}</small></div><time>{formatDate(item.created_at)}</time></article>)}</div>:<p className="admin-empty-note">No activity has been logged yet.</p>}
   </section>
   <section className="admin-panel"><header><div><small>INBOX</small><h3>Recent enquiries</h3></div>{hasPermission('enquiries.view')&&<Link to="/admin/contact-submissions">View all <ArrowUpRight size={14}/></Link>}</header>
    {data.recentEnquiries.length?<div className="admin-inbox-list">{data.recentEnquiries.map((item)=><Link to="/admin/contact-submissions" key={item.id}><span><strong>{item.name}</strong><small>{item.enquiry_type} · {formatDate(item.submitted_at)}</small></span><b>{item.status.replaceAll('_',' ')}</b></Link>)}</div>:<p className="admin-empty-note">No enquiries received yet.</p>}
   </section>
  </div>
  <section className="admin-panel admin-upcoming"><header><div><small>CALENDAR</small><h3>Upcoming events</h3></div>{hasPermission('events.view')&&<Link to="/admin/events">Manage events <ArrowUpRight size={14}/></Link>}</header>
   {data.upcomingEvents.length?<div className="admin-upcoming__grid">{data.upcomingEvents.map((item)=><article key={item.id}><span>{new Date(`${item.start_date}`).toLocaleDateString(undefined,{month:'short',day:'2-digit'})}</span><div><strong>{item.title}</strong><small>{item.category}</small></div></article>)}</div>:<p className="admin-empty-note">No published upcoming events.</p>}
  </section>
 </section>;
}
