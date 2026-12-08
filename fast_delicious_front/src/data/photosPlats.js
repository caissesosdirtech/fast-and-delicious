// Associe automatiquement une photo locale (livrée dans public/plats/) à un plat,
// en se basant sur son NOM. Avantage : les photos sont intégrées au front, donc elles
// survivent à chaque redéploiement Railway (contrairement à un upload via l'admin, effacé
// à chaque déploiement). Aucune image à téléverser : il suffit que le plat porte un nom
// reconnu ci-dessous.
//
// Priorité d'affichage dans le menu : plat.image (si un jour tu en uploades une) > photo
// locale (ci-dessous) > icône de secours. Les catégories et les plats en base ne sont pas
// modifiés : on ne fait qu'ajouter l'affichage d'une image.

// Normalise un texte : minuscules, sans accents, espaces simples.
function normaliser(texte) {
  return (texte || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // retire les accents
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Règles testées dans l'ordre : la première qui correspond gagne.
// `motifs` : au moins un groupe de mots doit être entièrement présent dans le nom normalisé.
const REGLES = [
  // Formules (affiches toutes faites, anciennes cartes). Noms du type "Formule 1 — Doukouré".
  { fichier: "formule-doukoure.png",     motifs: [["doukoure"]] },
  { fichier: "formule-diaytaar.png",     motifs: [["diaytaar"]] },
  { fichier: "formule-beuri-maana.png",  motifs: [["beuri"], ["maana"]] },

  // --- Page 1 : Crêpes (règles précises avant les génériques) ---
  { fichier: "crepe-texas-jolof.png",    motifs: [["crepe", "texas"], ["crepe", "jolof"], ["crepe", "poulet"]] },
  { fichier: "crepe-jambon-fromage.png", motifs: [["crepe", "jambon"], ["crepe", "fromage"]] },
  { fichier: "crepe-noisette.png",       motifs: [["crepe", "noisette"], ["crepe", "mordjene"]] },
  { fichier: "crepe-citron.png",         motifs: [["crepe", "citron"]] },
  { fichier: "crepe-sucre.png",          motifs: [["crepe", "sucre"]] },
  { fichier: "crepe-nutella.png",        motifs: [["crepe", "nutella"], ["crepe", "chocolat"], ["crepe"]] },

  // --- Page 1 : Poulet, wraps, snacks ---
  { fichier: "wrap-poulet.png",          motifs: [["wrap"], ["tortilla"]] },
  { fichier: "chicken-pop-corn.png",     motifs: [["pop", "corn"], ["popcorn"]] },
  { fichier: "chicken-corndog.png",      motifs: [["corndog"], ["corn", "dog"]] },
  { fichier: "wings.png",                motifs: [["wings"], ["wing"], ["ailes", "poulet"], ["aile", "poulet"]] },
  { fichier: "chicken-tenders.png",      motifs: [["tender"], ["nugget"], ["chicken"]] },
  { fichier: "hot-dog.png",              motifs: [["hot", "dog"], ["hotdog"]] },
  { fichier: "cheesy-fries.png",         motifs: [["cheesy"], ["frites", "fromage"]] },
  { fichier: "classic-french-fries.png", motifs: [["frites"], ["fries"]] },

  // Anciens produits (masqués du menu, gardés pour l'historique)
  { fichier: "green-teranga-fataya.png", motifs: [["fataya"], ["teranga"]] },
  { fichier: "pain-haricots.png",        motifs: [["pain", "haricot"], ["haricot"]] },
  { fichier: "pain-thon.png",            motifs: [["pain", "thon"], ["thon"]] },
  { fichier: "donuts-bissap.png",        motifs: [["donut"]] },
  { fichier: "the-bissap.png",           motifs: [["the", "bissap"]] },

  // --- Page 2 : Jus naturels (avec ou sans le mot "jus" dans le nom) ---
  { fichier: "jus-bissap.png",           motifs: [["bissap"]] },
  { fichier: "jus-bouye.png",            motifs: [["bouye"], ["pain de singe"], ["baobab"]] },
  { fichier: "jus-maad.png",             motifs: [["maad"], ["madd"]] },
  { fichier: "jus-ditakh.png",           motifs: [["ditakh"], ["ditax"]] },
  { fichier: "jus-gingembre.png",        motifs: [["gingembre"]] },
  { fichier: "lemonade-passion.png",     motifs: [["lemonade"], ["limonade"], ["passion"]] },
  { fichier: "jus-citron.png",           motifs: [["jus", "citron"]] },

  // --- Page 2 : Sodas ---
  { fichier: "coca-zero.png",            motifs: [["coca", "zero"]] },
  { fichier: "coca.png",                 motifs: [["coca"]] },
  { fichier: "fanta.png",                motifs: [["fanta"]] },
  { fichier: "sprite.png",               motifs: [["sprite"]] },
  { fichier: "fanta-coca-sprite.png",    motifs: [["soda"]] },

  // --- Page 2 : Boissons chaudes & eau ---
  { fichier: "cafe-nespresso.png",       motifs: [["nespresso"]] },
  { fichier: "chocolat-chaud.png",       motifs: [["chocolat", "chaud"]] },
  { fichier: "cafe-touba.png",           motifs: [["touba"], ["cafe"]] },
  { fichier: "the-menthe.png",           motifs: [["menthe"]] },
  { fichier: "jus-locaux.png",           motifs: [["jus"]] },
  { fichier: "eau-minerale.png",         motifs: [["eau"], ["minerale"]] },
];

export function photoLocalePlat(nom) {
  const n = normaliser(nom);
  if (!n) return null;
  for (const regle of REGLES) {
    const correspond = regle.motifs.some((mots) => mots.every((m) => n.includes(m)));
    if (correspond) return `/plats/${regle.fichier}`;
  }
  return null;
}

// Photo à afficher pour un plat : celle envoyée depuis l'admin d'abord, sinon la photo
// automatique (d'après le nom), sinon rien (l'appelant affiche alors une icône).
export function photoPlat(plat) {
  return plat?.image || photoLocalePlat(plat?.nom) || null;
}

// À mettre sur <img onError>. Si la photo envoyée ne se charge plus (ex : fichier perdu
// lors d'un redéploiement sans volume), on bascule sur la photo automatique, sinon on la cache.
export function secoursPhoto(plat) {
  return (e) => {
    const img = e.currentTarget;
    const locale = photoLocalePlat(plat?.nom);
    if (locale && !img.src.endsWith(locale)) {
      img.src = locale;
    } else {
      img.style.visibility = "hidden";
    }
  };
}
