import { useState } from "react";
import { Plus } from "lucide-react";
import "./FAQ.css";
export default function FAQAccordion({ items, search = "" }) {
  const [open, setOpen] = useState(0);
  const filtered = items.filter((x) =>
    `${x.q} ${x.a}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="faq-list">
      {filtered.map((item, i) => (
        <div className={`faq-item ${open === i ? "is-open" : ""}`} key={item.q}>
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
          >
            <span>0{i + 1}</span>
            <strong>{item.q}</strong>
            <Plus />
          </button>
          {open === i && <p>{item.a}</p>}
        </div>
      ))}
    </div>
  );
}
