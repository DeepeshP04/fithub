export default function SectionHeading({ eyebrow, title, dark = false }) {
  return (
    <div
      className={
        dark ? "section-heading section-heading--dark" : "section-heading"
      }
    >
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="display">{title}</h2>
    </div>
  );
}
