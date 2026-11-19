import { useEffect, useState } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import "./ScrollControls.css";
export default function ScrollControls() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 600);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <>
      <a
        className="whatsapp-float"
        href="https://wa.me/919876543210"
        aria-label="WhatsApp FITHUB"
      >
        <MessageCircle />
      </a>
      {visible && (
        <button
          className="scroll-top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
        >
          <ArrowUp />
        </button>
      )}
    </>
  );
}
