import { useState } from "react";
import "./BanniereNoel.css";

// Période d'affichage : du 1er décembre au 6 janvier inclus. Hors période, la bannière
// disparaît toute seule — rien à retirer du code après les fêtes.
export function enPeriodeDesFetes(date = new Date()) {
  const mois = date.getMonth(); // 0 = janvier, 11 = décembre
  return mois === 11 || (mois === 0 && date.getDate() <= 6);
}

const CLE_MASQUEE = "banniere_noel_masquee_" + new Date().getFullYear();

function dejaMasquee() {
  try {
    return sessionStorage.getItem(CLE_MASQUEE) === "1";
  } catch {
    return false;
  }
}

// Flocons répartis à la main (pas d'aléatoire : rendu identique à chaque affichage).
const FLOCONS = [
  [4, 0, 9], [12, 2.4, 7], [21, 1.1, 11], [30, 3.6, 8], [38, 0.6, 10], [47, 2.9, 7],
  [55, 1.7, 12], [63, 4.1, 8], [71, 0.3, 9], [79, 2.2, 11], [87, 3.3, 7], [95, 1.4, 10],
];

export default function BanniereNoel() {
  const [masquee, setMasquee] = useState(dejaMasquee);

  if (!enPeriodeDesFetes() || masquee) return null;

  function fermer() {
    setMasquee(true);
    try {
      sessionStorage.setItem(CLE_MASQUEE, "1");
    } catch {
      /* navigateur strict : on masque juste pour cette page */
    }
  }

  return (
    <section className="noel" aria-label="Joyeuses fêtes">
      <div className="noel-flocons" aria-hidden="true">
        {FLOCONS.map(([gauche, delai, taille], i) => (
          <span key={i} style={{ left: `${gauche}%`, animationDelay: `${delai}s`, fontSize: `${taille}px` }}>❄</span>
        ))}
      </div>

      <div className="noel-guirlande" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => <span key={i} />)}
      </div>

      <div className="noel-contenu">
        <svg className="noel-sapin" viewBox="0 0 64 80" aria-hidden="true">
          <polygon points="32,6 50,32 41,32 56,52 44,52 60,70 4,70 20,52 8,52 23,32 14,32" fill="#1F7A4D" />
          <rect x="27" y="70" width="10" height="9" rx="1.5" fill="#7A4A23" />
          <polygon points="32,0 34.2,5 39.5,5.4 35.4,8.8 36.7,14 32,11.1 27.3,14 28.6,8.8 24.5,5.4 29.8,5" fill="#F4C542" />
          <circle cx="25" cy="40" r="2.6" fill="#E23B3B" />
          <circle cx="39" cy="46" r="2.6" fill="#F4C542" />
          <circle cx="30" cy="58" r="2.6" fill="#F4C542" />
          <circle cx="44" cy="62" r="2.6" fill="#E23B3B" />
          <circle cx="19" cy="63" r="2.6" fill="#fff" />
        </svg>

        <div className="noel-texte">
          <p className="noel-surtitre">Fast &amp; Delicious vous souhaite</p>
          <h2 className="noel-titre">Joyeuses fêtes&nbsp;!</h2>
          {/* chevrons repris du logo Fast & Delicious */}
          <div className="noel-chevrons" aria-hidden="true">
            {["#D6402A", "#D6402A", "#E8A63B", "#E8A63B", "#3D8A4F", "#3D8A4F", "#E8A63B", "#E8A63B", "#3D8A4F", "#3D8A4F"].map((c, i) => (
              <svg key={i} viewBox="0 0 10 12" width="11" height="13"><path d="M1 0 L9 6 L1 12 L4 6 Z" fill={c} /></svg>
            ))}
          </div>
          <p className="noel-sous">
            Crêpes, chicken et boissons chaudes pour vos soirées de fin d'année.
            Commandez ici, livraison disponible.
          </p>
        </div>

        <span className="noel-cadeau" aria-hidden="true">🎁</span>
      </div>

      <button className="noel-fermer" onClick={fermer} aria-label="Masquer la bannière des fêtes">✕</button>
    </section>
  );
}
