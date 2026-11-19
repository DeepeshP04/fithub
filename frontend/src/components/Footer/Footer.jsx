import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Users, Play } from 'lucide-react';
import './Footer.css';
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__top">
        <div><Link className="logo logo--light" to="/">FIT<span>HUB</span><i>8</i></Link><p>Move. Play. Belong.</p></div>
        <nav aria-label="Footer navigation">
          <div><strong>Explore</strong><Link to="/about">About</Link><Link to="/services">Services</Link><Link to="/facilities">Facilities</Link><Link to="/membership">Membership</Link></div>
          <div><strong>Visit</strong><Link to="/reviews">Reviews</Link><Link to="/gallery">Photo & video media</Link><Link to="/faq">FAQ</Link></div>
          <div><strong>Connect</strong><Link to="/careers">Careers</Link><Link to="/contact">Contact</Link><a href="tel:+919876543210">+91 98765 43210</a><a href="mailto:hello@fithubdemo.com">Email us</a></div>
        </nav>
        <form className="newsletter" onSubmit={(e)=>e.preventDefault()}>
          <label htmlFor="newsletter">Get the good stuff</label>
          <div><input id="newsletter" type="email" placeholder="YOUR EMAIL" required/><button aria-label="Subscribe"><ArrowUpRight/></button></div>
        </form>
      </div>
      <div className="container footer__bottom"><span>© 2026 FITHUB DEMO · FICTIONAL BUSINESS</span><div><a href="#" aria-label="Instagram"><Camera/></a><a href="#" aria-label="Facebook"><Users/></a><a href="#" aria-label="YouTube"><Play/></a></div><span>PRIVACY · TERMS</span></div>
    </footer>
  );
}
