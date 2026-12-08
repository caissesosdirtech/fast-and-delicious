# Fast & Delicious — mise à jour décembre 2026

Ce dossier contient **uniquement les fichiers ajoutés ou modifiés**, rangés comme dans vos projets.
Copiez `fast_delicious_front` et `fast_delicious_back` par-dessus vos dossiers existants
(Windows demande « Remplacer les fichiers » : répondre **Oui pour tout**).

## Ce qui change

1. **Nouveau menu** (page 1 : crêpes, poulet & wraps, hot-dog & frites ; page 2 : sodas, jus naturels, boissons chaudes & eau).
   Jus, thé et café Touba ont deux tailles **Petit / Grand** (500/1000 F et 300/500 F), regroupées sur une seule carte avec un sélecteur.
   Les anciens plats (formules, fataya, pain thon…) sont **masqués, pas supprimés** : l'historique et les statistiques restent justes, et on peut les réactiver dans Produits.
2. **Photos** : chaque produit a son fichier dans `public/plats/`. Prompts IA et noms de fichiers dans `fast_delicious_front/PHOTOS_IA.md`.
3. **Vente directe** : l'admin arrive maintenant directement sur son tableau de bord après connexion (avant, tout le monde arrivait sur l'écran caisse, d'où le clic en plus). La caissière a aussi sa rubrique « Vente directe ».
4. **Bannière de Noël** sur la page d'accueil, affichée du 1er décembre au 6 janvier puis masquée automatiquement.
5. **Devis événements** : formulaire public sur `/devis` (goûter d'école, entreprise, familial, pique-nique), demandes à traiter dans Admin → 🎉 Devis (statut, montant, note, bouton WhatsApp).
6. Correction : le menu public n'affiche plus les plats marqués « Indisponible » ni les rubriques vides.

## 1. Tester en local (PowerShell)

```powershell
# Backend
cd fast_delicious_back
python manage.py migrate
python manage.py mettre_a_jour_menu --essai   # montre ce qui va changer, sans rien enregistrer
python manage.py mettre_a_jour_menu           # applique le menu
python manage.py test devis
python manage.py runserver

# Front (autre fenêtre)
cd fast_delicious_front
npm install
npm run dev
```

Pages à vérifier : `http://localhost:5173/` (bannière, tailles des jus), `/devis`, `/staff/login` (connexion admin → arrive sur /admin).

## 2. Mettre en ligne

```powershell
# Dans chaque projet (back puis front)
git add -A
git commit -m "feat(menu): nouveau menu, devis événements et bannière de Noël"
git push
```

- **Railway (back)** : la migration de la nouvelle table des devis se lance toute seule au démarrage.
  Il reste à appliquer le menu **une seule fois** sur la base de production :
  ```powershell
  railway ssh
  python manage.py mettre_a_jour_menu
  exit
  ```
  (Ou dans le tableau de bord Railway : service → onglet du shell, même commande.)
- **Cloudflare Pages (front)** : se redéploie au `git push`. Puis Ctrl + F5 sur le site.

⚠️ Ne relancez pas `mettre_a_jour_menu` plus tard si vous avez ajouté des produits depuis l'admin :
elle masque tout ce qui n'est pas dans sa liste. Pour les changements de prix courants, passez par Admin → Produits.
