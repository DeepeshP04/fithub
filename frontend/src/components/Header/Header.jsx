import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Clock3, MapPin, Menu, Phone, X } from 'lucide-react';
import { usePublicSettings } from '../../contexts/PublicSettingsContext';
import './Header.css';

const dropdowns = {
  about: [
    ['Our Story', '/about/our-story'],
    ['Our Team', '/about/team'],
    ['Mission & Vision', '/about/mission'],
  ],
  services: [
    ['Gym & Strength', '/services/gym'],
    ['Personal Training', '/services/personal-training'],
    ['Group Classes', '/services/group-classes'],
    ['Sports & Games', '/services/sports'],
    ['Physiotherapy', '/services/physiotherapy'],
    ['Rehab & Recovery', '/services/rehab-recovery'],
    ['Sports Nutrition', '/services/nutrition'],
  ],
  facilities: [
    ['Gym Floor', '/facilities/gym-floor'],
    ['Sports Courts', '/facilities/sports-courts'],
    ['Training Studios', '/facilities/studios'],
    ['Recreation Zones', '/facilities/recreation'],
  ],
  media: [
    ['Photo Gallery', '/gallery'],
    ['Video Gallery', '/gallery?type=video'],
  ],
};

function formatOpeningHours(hours) {
  if (!Array.isArray(hours) || hours.length === 0) return 'HOURS · VIEW CONTACT PAGE';
  const openDays = hours.filter((item) => !item.closed && item.opening_time && item.closing_time);
  const sameHours = openDays.length === 7 && openDays.every(
    (item) => item.opening_time === openDays[0].opening_time && item.closing_time === openDays[0].closing_time,
  );
  if (!sameHours) return 'HOURS VARY · VIEW CONTACT PAGE';

  const formatTime = (time) => new Date(`1970-01-01T${time}`).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `OPEN DAILY · ${formatTime(openDays[0].opening_time)} – ${formatTime(openDays[0].closing_time)}`;
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [open, setOpen] = useState('');
  const location = useLocation();
  const { settings, error } = usePublicSettings();
  const businessName = settings?.business_name || 'FITHUB';
  const phone = settings?.phone || '+91 98765 43210';
  const phoneLink = phone.replace(/[^\d+]/g, '');
  const logo = settings?.logo_url
    ? <img src={settings.logo_url} alt={businessName} style={{ maxHeight: 34, maxWidth: 150 }} />
    : businessName;
  useEffect(() => { setMobileOpen(false); setOpen(''); document.body.classList.toggle('menu-open', mobileOpen); }, [location.pathname]);
  useEffect(() => () => document.body.classList.remove('menu-open'), []);

  return (
    <>
      <div className="utility">
        <div className="container utility__inner">
          <span><Clock3 size={13}/> {formatOpeningHours(settings?.opening_hours)}</span>
          <a href={`tel:${phoneLink}`}><Phone size={13}/> {phone}</a>
          <Link to="/contact"><MapPin size={13}/> FIND {businessName.toUpperCase()}</Link>
          <strong>{settings?.announcement_text || settings?.cta_text || `WELCOME TO ${businessName.toUpperCase()}`}</strong>
        </div>
      </div>
      {error && <p className="public-settings-error" role="alert">Could not load website settings: {error}</p>}
      <header className="header">
        <div className="container header__inner">
          <Link className="logo" to="/" aria-label={`${businessName} home`}>{logo}</Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/">Home</NavLink>
            {Object.entries(dropdowns).map(([key, items]) => (
              <div className="nav-dropdown" key={key}>
                <button onClick={() => setOpen(open === key ? '' : key)}>
                  {key === 'about' ? 'About Us' : key === 'services' ? 'Services' : key === 'facilities' ? 'Facilities' : 'Media'} <ChevronDown size={14}/>
                </button>
                {open === key && <div className="mega-menu">{items.map(([label, path]) => <NavLink key={path} to={path}>{label}</NavLink>)}</div>}
              </div>
            ))}
            <NavLink to="/membership">Membership</NavLink>
            <NavLink to="/reviews">Reviews</NavLink>
            <NavLink to="/careers">Careers</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <Link className="header-cta" to="/membership">{settings?.cta_text || `Join ${businessName}`}</Link>
          <button className="menu-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu/></button>
        </div>
      </header>
      {mobileOpen && (
        <div className="mobile-menu">
          <div className="mobile-menu__top"><Link className="logo logo--light" to="/" onClick={() => setMobileOpen(false)}>{logo}</Link><button onClick={() => setMobileOpen(false)} aria-label="Close menu"><X/></button></div>
          <nav>
            <NavLink to="/">Home</NavLink>
            {Object.entries(dropdowns).map(([key, items]) => (
              <div key={key}>
                <button onClick={() => setOpen(open === key ? '' : key)}>
                  {key === 'about' ? 'About Us' : key === 'services' ? 'Services' : key === 'facilities' ? 'Facilities' : 'Media'} <ChevronDown size={18}/>
                </button>
                {open === key && <div className="mobile-submenu">{items.map(([label,path]) => <NavLink key={path} to={path}>{label}</NavLink>)}</div>}
              </div>
            ))}
            {[['Membership','/membership'],['Reviews','/reviews'],['Careers','/careers'],['FAQ','/faq'],['Contact','/contact']].map(([label,path]) => <NavLink key={path} to={path}>{label}</NavLink>)}
          </nav>
          <Link className="button button--lime mobile-menu__cta" to="/membership" onClick={() => setMobileOpen(false)}>{settings?.cta_text || `Join ${businessName}`}</Link>
        </div>
      )}
    </>
  );
}
