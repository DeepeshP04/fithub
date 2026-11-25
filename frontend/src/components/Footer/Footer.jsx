import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Users, Play } from 'lucide-react';
import { usePublicSettings } from '../../contexts/PublicSettingsContext';
import './Footer.css';

function getSocialLinks(value) {
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
  return Object.entries(value).flatMap(([name, link]) => {
    if (typeof link !== 'string') return [];
    try {
      const url = new URL(link);
      return ['http:', 'https:'].includes(url.protocol) ? [{ name, href: url.href }] : [];
    } catch {
      return [];
    }
  });
}

export default function Footer() {
  const { settings } = usePublicSettings();
  const businessName = settings?.business_name || 'FITHUB';
  const phone = settings?.phone || '+91 98765 43210';
  const phoneLink = phone.replace(/[^\d+]/g, '');
  const email = settings?.email || 'hello@fithubdemo.com';
  const socials = getSocialLinks(settings?.social_links);

  return (
    <footer className="footer">
      <div className="container footer__top">
        <div><Link className="logo logo--light" to="/">{settings?.logo_url ? <img src={settings.logo_url} alt={businessName} style={{ maxHeight: 34, maxWidth: 150 }} /> : businessName}</Link><p>{settings?.footer_text || 'Move. Play. Belong.'}</p></div>
        <nav aria-label="Footer navigation">
          <div><strong>Explore</strong><Link to="/about">About</Link><Link to="/services">Services</Link><Link to="/facilities">Facilities</Link><Link to="/membership">Membership</Link></div>
          <div><strong>Visit</strong><Link to="/reviews">Reviews</Link><Link to="/gallery">Photo & video media</Link><Link to="/faq">FAQ</Link></div>
          <div><strong>Connect</strong><Link to="/careers">Careers</Link><Link to="/contact">Contact</Link><a href={`tel:${phoneLink}`}>{phone}</a><a href={`mailto:${email}`}>{email}</a></div>
        </nav>
        <form className="newsletter" onSubmit={(e)=>e.preventDefault()}>
          <label htmlFor="newsletter">Get the good stuff</label>
          <div><input id="newsletter" type="email" placeholder="YOUR EMAIL" required/><button aria-label="Subscribe"><ArrowUpRight/></button></div>
        </form>
      </div>
      <div className="container footer__bottom"><span>© {new Date().getFullYear()} {businessName.toUpperCase()}</span><div>{socials.map(({ name, href }) => {
        const label = name.charAt(0).toUpperCase() + name.slice(1);
        const Icon = /instagram/i.test(name) ? Camera : /youtube/i.test(name) ? Play : Users;
        return <a href={href} aria-label={label} key={name} target="_blank" rel="noreferrer"><Icon/></a>;
      })}</div><span>{settings?.address || 'Move. Play. Belong.'}</span></div>
    </footer>
  );
}
