import { useEffect, useState } from "react";
import "./BoutonHautDePage.css";

// Bouton rond en bas à droite qui apparaît après un peu de défilement
// et ramène en haut de la page en douceur.
export default function BoutonHautDePage() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const surDefilement = () => setVisible(window.scrollY > 500);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  function remonter() {
    const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: doux ? "smooth" : "auto" });
  }

  return (
    <button
      type="button"
      className={`haut-de-page${visible ? " visible" : ""}`}
      onClick={remonter}
      aria-label="Revenir en haut de la page"
      title="Haut de page"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
