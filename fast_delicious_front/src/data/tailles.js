// Produits vendus en plusieurs tailles (ex : « Bissap · Petit » 500 F et « Bissap · Grand » 1000 F).
// En base ce sont deux plats distincts — la caisse, la cuisine et les statistiques restent justes.
// Pour le client, on les regroupe sur UNE carte avec un sélecteur de taille.

const SEPARATEUR = /\s+·\s+/;

export function nomDeBase(nom) {
  return (nom || "").split(SEPARATEUR)[0];
}

export function nomTaille(nom) {
  const morceaux = (nom || "").split(SEPARATEUR);
  return morceaux.length > 1 ? morceaux.slice(1).join(" · ") : null;
}

// Renvoie la liste des plats où les tailles d'un même produit sont fusionnées en un objet
// { cle, nom, description, tailles: [plat, plat] }, à la place du premier plat rencontré.
export function regrouperTailles(plats) {
  const groupes = new Map();
  const resultat = [];
  for (const plat of plats) {
    const taille = nomTaille(plat.nom);
    if (!taille) {
      resultat.push(plat);
      continue;
    }
    const base = nomDeBase(plat.nom);
    let groupe = groupes.get(base);
    if (!groupe) {
      groupe = { cle: `taille-${base}`, nom: base, description: plat.description, tailles: [] };
      groupes.set(base, groupe);
      resultat.push(groupe);
    }
    groupe.tailles.push(plat);
  }
  for (const g of groupes.values()) g.tailles.sort((a, b) => Number(a.prix) - Number(b.prix));
  return resultat;
}
