import { Link } from 'react-router-dom';
import './NotFound.css';
export default function NotFound(){return <section className="not-found"><div className="container"><span className="eyebrow">404 · WRONG TURN</span><h1 className="display">Keep moving.</h1><Link className="button button--lime" to="/">Back to FITHUB</Link></div></section>}
