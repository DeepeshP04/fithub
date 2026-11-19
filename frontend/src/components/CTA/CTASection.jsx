import { Link } from "react-router-dom";
import "./CTASection.css";
export default function CTASection({
  title = "Let's get moving.",
  light = false,
}) {
  return (
    <section
      className={light ? "cta-section cta-section--light" : "cta-section"}
    >
      <div className="container">
        <h2 className="display">{title}</h2>
        <div>
          <Link className="button button--lime" to="/membership">
            Join FITHUB
          </Link>
          <Link className="button" to="/contact">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
