import { useEffect, useRef } from "react";
import "./PhotoPleinEcran.css";

// Photo d'un produit affichée en grand, par-dessus le menu.
// Se ferme au toucher n'importe où, avec le bouton ✕ ou la touche Échap.
export default function PhotoPleinEcran({ photo, onFermer }) {
  const boutonFermer = useRef(null);

  useEffect(() => {
    if (!photo) return undefined;
    const surTouche = (e) => e.key === "Escape" && onFermer();
    document.addEventListener("keydown", surTouche);
    const ancienOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // pas de défilement du menu derrière
    boutonFermer.current?.focus();
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = ancienOverflow;
    };
  }, [photo, onFermer]);

  if (!photo) return null;

  return (
    <div className="photo-plein" role="dialog" aria-modal="true" aria-label={photo.nom} onClick={onFermer}>
      <button ref={boutonFermer} className="photo-plein-fermer" onClick={onFermer} aria-label="Fermer la photo">✕</button>
      <figure className="photo-plein-cadre">
        <img src={photo.src} alt={photo.nom} />
        <figcaption>
          <strong>{photo.nom}</strong>
          {photo.prix && <span>{photo.prix}</span>}
        </figcaption>
      </figure>
    </div>
  );
}
