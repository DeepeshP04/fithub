import { Link } from "react-router-dom";
import PageHero from "../../components/PageHero/PageHero";
import CTASection from "../../components/CTA/CTASection";
import PublicContentStatus from "../../components/PublicContentStatus/PublicContentStatus";
import usePublicCollection from "../../hooks/usePublicCollection";
import { images } from "../../data/content";
import "./Services.css";
export default function Services() {
  const { items: services, loading, error } = usePublicCollection("services");
  return (
    <>
      <PageHero
        title={
          <>
            Find your way
            <br />
            to move.
          </>
        }
        text="Every person has their own kind of active. Find yours under one roof."
        image={images.hero}
        cta={{ label: "Take a look inside", to: "/facilities" }}
      />
      <section className="service-index section">
        <div className="container">
          <PublicContentStatus loading={loading} error={error} />
          {services.map((item, i) => (
            <Link
              className="service-index__item"
              to={`/services/${item.slug}`}
              key={item.id || item.slug}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h2 className="display">{item.name}</h2>
              <p>{item.short_description}</p>
              {item.cover_image && (
                <img src={item.cover_image} alt="" loading="lazy" />
              )}
              <b>→</b>
            </Link>
          ))}
        </div>
      </section>
      <CTASection />
    </>
  );
}
