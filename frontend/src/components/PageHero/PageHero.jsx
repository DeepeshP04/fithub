import { Link } from "react-router-dom";
import "./PageHero.css";
export default function PageHero({
  title,
  text,
  image,
  label = "FITHUB / DEMO",
  cta,
}) {
  return (
    <section
      className="page-hero"
      style={{ "--hero-image": `url("${image}")` }}
    >
      <div className="grid-overlay" />
      <div className="container page-hero__inner">
        <span className="eyebrow">{label}</span>
        <h1 className="display">{title}</h1>
        {text && <p>{text}</p>}
        {cta && (
          cta.href && /^https?:\/\//i.test(cta.href)
            ? <a className="button button--lime" href={cta.href} target="_blank" rel="noreferrer">{cta.label}</a>
            : <Link className="button button--lime" to={cta.to}>{cta.label}</Link>
        )}
      </div>
    </section>
  );
}
