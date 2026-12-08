import { useEffect, useState } from "react";
import client from "../api/client";
import EmptyState from "./EmptyState";
import "./AdminContenus.css";
import "./DevisContenu.css";

const STATUTS = [
  { valeur: "NOUVEAU", label: "Nouveau" },
  { valeur: "EN_COURS", label: "En cours" },
  { valeur: "ENVOYE", label: "Devis envoyé" },
  { valeur: "ACCEPTE", label: "Accepté" },
  { valeur: "REFUSE", label: "Refusé / sans suite" },
];

function dateFr(iso, avecHeure = false) {
  if (!iso) return "—";
  const d = new Date(avecHeure ? iso : `${iso}T00:00:00`);
  return d.toLocaleDateString("fr-FR", avecHeure
    ? { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }
    : { weekday: "short", day: "numeric", month: "long", year: "numeric" });
}

// « , de 18:00 à 23:00 » / « , à partir de 18:00 » / « , jusqu'à 23:00 »
function horaires(d) {
  const debut = d.heure_debut?.slice(0, 5);
  const fin = d.heure_fin?.slice(0, 5);
  if (debut && fin) return `, de ${debut} à ${fin}`;
  if (debut) return `, à partir de ${debut}`;
  if (fin) return `, jusqu'à ${fin}`;
  return "";
}

// Numéro sénégalais à 9 chiffres → lien WhatsApp international (221).
function lienWhatsApp(tel, nom) {
  let chiffres = (tel || "").replace(/\D/g, "");
  if (chiffres.length === 9) chiffres = `221${chiffres}`;
  const texte = encodeURIComponent(`Bonjour ${nom}, c'est Fast & Delicious au sujet de votre demande de devis.`);
  return `https://wa.me/${chiffres}?text=${texte}`;
}

export default function DevisContenu() {
  const [devis, setDevis] = useState(null);
  const [filtre, setFiltre] = useState("");
  const [ouvert, setOuvert] = useState(null);
  const [erreur, setErreur] = useState(null);

  function charger() {
    setErreur(null);
    client
      .get("devis/", { params: filtre ? { statut: filtre } : {} })
      .then((r) => setDevis(r.data))
      .catch(() => setErreur("Impossible de charger les demandes de devis."));
  }

  useEffect(charger, [filtre]); // eslint-disable-line react-hooks/exhaustive-deps

  async function enregistrer(id, changements) {
    const r = await client.patch(`devis/${id}/`, changements);
    setDevis((prev) => prev.map((d) => (d.id === id ? r.data : d)));
    return r.data;
  }

  const nbNouveaux = (devis || []).filter((d) => d.statut === "NOUVEAU").length;

  return (
    <div>
      <div className="admin-contenu-header">
        <h3>
          Demandes de devis {nbNouveaux > 0 && <span className="devis-badge-nouveau">{nbNouveaux} nouveau{nbNouveaux > 1 ? "x" : ""}</span>}
        </h3>
        <div className="devis-outils">
          <select value={filtre} onChange={(e) => setFiltre(e.target.value)} aria-label="Filtrer par statut">
            <option value="">Tous les statuts</option>
            {STATUTS.map((s) => <option key={s.valeur} value={s.valeur}>{s.label}</option>)}
          </select>
          <button className="admin-btn-ajouter" onClick={charger}>🔄 Actualiser</button>
        </div>
      </div>

      <p className="devis-aide">
        Formulaire public : <a href="/devis" target="_blank" rel="noreferrer">{window.location.host}/devis</a> — à partager sur WhatsApp, Instagram...
      </p>

      {erreur && <p className="admin-modal-erreur">{erreur}</p>}
      {devis === null && !erreur && <p className="chargement-texte">Chargement...</p>}
      {devis && devis.length === 0 && (
        <EmptyState icon="🎉" title={filtre ? "Aucune demande avec ce statut" : "Aucune demande de devis pour le moment"} />
      )}

      <div className="devis-liste">
        {(devis || []).map((d) => (
          <div className={`devis-carte statut-${d.statut.toLowerCase()}`} key={d.id}>
            <button className="devis-carte-tete" onClick={() => setOuvert(ouvert === d.id ? null : d.id)} aria-expanded={ouvert === d.id}>
              <span className="devis-carte-num font-mono">#{d.id}</span>
              <span className="devis-carte-principal">
                <strong>{d.type_evenement_label}{d.precision_evenement ? ` · ${d.precision_evenement}` : ""}</strong>
                <span>{d.nom} — {d.nombre_personnes} pers. — {dateFr(d.date_evenement)}</span>
              </span>
              <span className={`devis-statut devis-statut-${d.statut.toLowerCase()}`}>{d.statut_label}</span>
            </button>

            {ouvert === d.id && <DetailDevis d={d} onEnregistrer={enregistrer} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function DetailDevis({ d, onEnregistrer }) {
  const [statut, setStatut] = useState(d.statut);
  const [montant, setMontant] = useState(d.montant_propose ?? "");
  const [note, setNote] = useState(d.note_interne || "");
  const [etat, setEtat] = useState(null);

  async function sauver() {
    setEtat("envoi");
    try {
      await onEnregistrer(d.id, {
        statut,
        montant_propose: montant === "" ? null : Number(montant),
        note_interne: note,
      });
      setEtat("ok");
    } catch {
      setEtat("erreur");
    }
  }

  return (
    <div className="devis-detail">
      <dl className="devis-infos">
        <div><dt>Téléphone</dt><dd><a href={`tel:${d.telephone.replace(/\s/g, "")}`}>{d.telephone}</a></dd></div>
        {d.email && <div><dt>E-mail</dt><dd><a href={`mailto:${d.email}`}>{d.email}</a></dd></div>}
        <div><dt>Date</dt><dd>{dateFr(d.date_evenement)}{horaires(d)}</dd></div>
        <div><dt>Lieu</dt><dd>{d.lieu}</dd></div>
        <div><dt>Personnes</dt><dd>{d.nombre_personnes}</dd></div>
        <div><dt>Livraison / service</dt><dd>{d.livraison ? "Oui" : "Non"}</dd></div>
        <div><dt>Budget indicatif</dt><dd>{d.budget_indicatif ? `${Number(d.budget_indicatif).toLocaleString("fr-FR")} F` : "—"}</dd></div>
        <div><dt>Produits souhaités</dt><dd>{d.produits_souhaites || "—"}</dd></div>
        {d.message && <div className="devis-infos-large"><dt>Message</dt><dd>{d.message}</dd></div>}
        <div className="devis-infos-large"><dt>Reçue le</dt><dd>{dateFr(d.cree_le, true)}</dd></div>
      </dl>

      <div className="devis-contact">
        <a className="devis-contact-wa" href={lienWhatsApp(d.telephone, d.nom)} target="_blank" rel="noreferrer">💬 WhatsApp</a>
        <a className="devis-contact-tel" href={`tel:${d.telephone.replace(/\s/g, "")}`}>📞 Appeler</a>
      </div>

      <div className="devis-suivi">
        <label>Statut
          <select value={statut} onChange={(e) => { setStatut(e.target.value); setEtat(null); }}>
            {STATUTS.map((s) => <option key={s.valeur} value={s.valeur}>{s.label}</option>)}
          </select>
        </label>
        <label>Montant proposé (F)
          <input type="number" min="0" step="500" value={montant} onChange={(e) => { setMontant(e.target.value); setEtat(null); }} />
        </label>
        <label className="devis-suivi-large">Note interne
          <textarea rows="2" value={note} onChange={(e) => { setNote(e.target.value); setEtat(null); }} placeholder="Ex : rappelé le 12/12, attend validation du directeur" />
        </label>
        <div className="devis-suivi-actions">
          <button className="admin-btn-ajouter" onClick={sauver} disabled={etat === "envoi"}>
            {etat === "envoi" ? "Enregistrement..." : "Enregistrer"}
          </button>
          {etat === "ok" && <span className="devis-ok">✓ Enregistré</span>}
          {etat === "erreur" && <span className="admin-modal-erreur">Échec de l'enregistrement</span>}
        </div>
      </div>
    </div>
  );
}
