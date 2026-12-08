import { useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import "./DevisEvenement.css";

const TYPES = [
  { valeur: "GOUTER_ECOLE", icone: "🎒", titre: "Goûter d'école", texte: "Crêpes, jus naturels et petits snacks pour les élèves." },
  { valeur: "ENTREPRISE", icone: "💼", titre: "Événement d'entreprise", texte: "Séminaire, pause-café, after-work, lancement..." },
  { valeur: "FAMILIAL", icone: "🎉", titre: "Événement familial", texte: "Anniversaire, rencontre, soirée jeux..." },
  { valeur: "PIQUE_NIQUE", icone: "🧺", titre: "Pique-nique", texte: "Paniers à emporter pour une sortie en plein air." },
];

const PRECISIONS_FAMILIAL = ["Anniversaire", "Rencontre", "Soirée jeux", "Autre"];
const PRODUITS = ["Crêpes", "Chicken (tenders, wings, pop corn)", "Wraps", "Hot-dogs & frites", "Jus naturels", "Sodas", "Boissons chaudes"];

const VIDE = {
  type_evenement: "", precision_evenement: "", nom: "", telephone: "", email: "",
  date_evenement: "", heure_debut: "", heure_fin: "", nombre_personnes: "", lieu: "",
  livraison: true, budget_indicatif: "", message: "",
};

function aujourdhui() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// Transforme les erreurs DRF ({champ: ["message"]}) en un texte lisible.
function messageErreur(err) {
  const data = err?.response?.data;
  if (err?.response?.status === 429) return "Trop de demandes envoyées. Réessaie dans un moment ou appelle-nous.";
  if (data && typeof data === "object") {
    const premier = Object.values(data).flat()[0];
    if (premier) return String(premier);
  }
  return "La demande n'a pas pu être envoyée. Vérifie ta connexion et réessaie.";
}

export default function DevisEvenement() {
  const [f, setF] = useState(VIDE);
  const [produits, setProduits] = useState([]);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [envoye, setEnvoye] = useState(null);

  const maj = (champ) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setF((prev) => ({ ...prev, [champ]: v }));
  };

  function basculerProduit(p) {
    setProduits((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  }

  async function envoyer(e) {
    e.preventDefault();
    setErreur(null);
    if (!f.type_evenement) {
      setErreur("Choisis d'abord le type d'événement.");
      return;
    }
    setEnvoi(true);
    try {
      const charge = {
        ...f,
        nombre_personnes: Number(f.nombre_personnes),
        budget_indicatif: f.budget_indicatif ? Number(f.budget_indicatif) : null,
        heure_debut: f.heure_debut || null,
        heure_fin: f.heure_fin || null,
        precision_evenement: f.type_evenement === "FAMILIAL" ? f.precision_evenement : "",
        produits_souhaites: produits.join(", "),
      };
      const res = await client.post("devis/", charge);
      setEnvoye(res.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnvoi(false);
    }
  }

  if (envoye) {
    const type = TYPES.find((t) => t.valeur === envoye.type_evenement);
    return (
      <div className="devis-page">
        <div className="devis-merci">
          <div className="devis-merci-icone" aria-hidden="true">✅</div>
          <h1 className="font-display">Demande bien reçue !</h1>
          <p>
            Merci {envoye.nom}. Ta demande de devis n°<strong>{envoye.id}</strong> ({type?.titre}, {envoye.nombre_personnes} personnes)
            est entre nos mains. On te recontacte au <strong>{envoye.telephone}</strong> très vite pour te proposer un tarif.
          </p>
          <div className="devis-merci-actions">
            <Link to="/" className="devis-btn">Voir le menu</Link>
            <button className="devis-btn devis-btn-clair" onClick={() => { setEnvoye(null); setF(VIDE); setProduits([]); }}>
              Nouvelle demande
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="devis-page">
      <header className="devis-entete">
        <span className="devis-surtitre">TRAITEUR · ÉVÉNEMENTS</span>
        <h1 className="font-display">Demande de devis</h1>
        <p>Fast &amp; Delicious s'occupe de la nourriture et des boissons de ton événement. Décris ton besoin, on te répond avec un prix.</p>
      </header>

      <form className="devis-form" onSubmit={envoyer}>
        <fieldset className="devis-bloc">
          <legend>1. Quel événement ?</legend>
          <div className="devis-types">
            {TYPES.map((t) => (
              <label key={t.valeur} className={`devis-type${f.type_evenement === t.valeur ? " actif" : ""}`}>
                <input type="radio" name="type" value={t.valeur} checked={f.type_evenement === t.valeur} onChange={maj("type_evenement")} />
                <span className="devis-type-icone" aria-hidden="true">{t.icone}</span>
                <span className="devis-type-titre">{t.titre}</span>
                <span className="devis-type-texte">{t.texte}</span>
              </label>
            ))}
          </div>

          {f.type_evenement === "FAMILIAL" && (
            <div className="devis-puces" role="group" aria-label="Précision">
              {PRECISIONS_FAMILIAL.map((p) => (
                <button type="button" key={p} className={f.precision_evenement === p ? "actif" : ""}
                  onClick={() => setF((prev) => ({ ...prev, precision_evenement: p }))}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="devis-bloc">
          <legend>2. Quand et où ?</legend>
          <div className="devis-grille">
            <label>Date *<input type="date" required min={aujourdhui()} value={f.date_evenement} onChange={maj("date_evenement")} /></label>
            <label>Nombre de personnes *<input type="number" required min="1" max="5000" inputMode="numeric" value={f.nombre_personnes} onChange={maj("nombre_personnes")} /></label>
            <label>Heure de début<input type="time" value={f.heure_debut} onChange={maj("heure_debut")} /></label>
            <label>Heure de fin<input type="time" value={f.heure_fin} onChange={maj("heure_fin")} /></label>
            <label className="devis-large">Lieu *<input required placeholder="Quartier, école, entreprise, plage..." value={f.lieu} onChange={maj("lieu")} /></label>
          </div>
          <label className="devis-case">
            <input type="checkbox" checked={f.livraison} onChange={maj("livraison")} />
            Livraison / service sur place souhaité
          </label>
        </fieldset>

        <fieldset className="devis-bloc">
          <legend>3. Qu'est-ce qui te ferait plaisir ?</legend>
          <div className="devis-puces">
            {PRODUITS.map((p) => (
              <button type="button" key={p} className={produits.includes(p) ? "actif" : ""} aria-pressed={produits.includes(p)} onClick={() => basculerProduit(p)}>
                {produits.includes(p) ? "✓ " : ""}{p}
              </button>
            ))}
          </div>
          <div className="devis-grille">
            <label>Budget indicatif (FCFA)<input type="number" min="0" step="500" inputMode="numeric" placeholder="Facultatif" value={f.budget_indicatif} onChange={maj("budget_indicatif")} /></label>
          </div>
          <label className="devis-large">Précisions<textarea rows="3" placeholder="Allergies, thème, horaires de service..." value={f.message} onChange={maj("message")} /></label>
        </fieldset>

        <fieldset className="devis-bloc">
          <legend>4. Tes coordonnées</legend>
          <div className="devis-grille">
            <label>Nom ou structure *<input required autoComplete="name" value={f.nom} onChange={maj("nom")} /></label>
            <label>Téléphone / WhatsApp *<input required type="tel" autoComplete="tel" placeholder="77 000 00 00" value={f.telephone} onChange={maj("telephone")} /></label>
            <label className="devis-large">E-mail<input type="email" autoComplete="email" placeholder="Facultatif" value={f.email} onChange={maj("email")} /></label>
          </div>
        </fieldset>

        {erreur && <div className="devis-erreur" role="alert">{erreur}</div>}

        <button className="devis-btn devis-envoyer" disabled={envoi}>
          {envoi ? "Envoi..." : "Envoyer ma demande de devis"}
        </button>
        <p className="devis-note">Gratuit et sans engagement. On te répond par téléphone ou WhatsApp.</p>
      </form>
    </div>
  );
}
