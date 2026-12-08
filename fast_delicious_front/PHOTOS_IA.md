# Photos des produits — Fast & Delicious

Le menu affiche automatiquement la photo dont le **nom de fichier** correspond au produit.
Pour changer une photo : remplacer le fichier du même nom dans `public/plats/`, puis redéployer
le front (Cloudflare Pages). Aucun code à toucher.

Les fichiers marqués « provisoire » sont pour l'instant une copie d'une photo voisine
(ex. la crêpe au citron montre la crêpe Nutella). Ils sont à remplacer en priorité.

## Réglages pour toutes les images

- Format **carré 1:1**, au moins **1024 × 1024 px**. Enregistrer en `.png` (ou `.jpg` renommé en `.png`, le navigateur l'affiche quand même).
- Produit **centré avec de la marge** autour : les cartes du menu recadrent le haut et le bas.
- **Pas de texte, pas de logo, pas de prix** sur l'image (les prix changent, le texte devient flou).
- Même ambiance partout, pour un menu cohérent. Ajouter cette phrase **à la fin de chaque prompt** :

> Professional food photography, square format, product centered with generous margin, warm natural light from the left, shallow depth of field, rustic dark wooden table, soft blurred background in warm cream and green tones, appetizing, ultra realistic, high detail, no text, no logo, no watermark, no people.

Outils possibles : ChatGPT (images), Gemini, Microsoft Designer / Bing Image Creator, Leonardo, Ideogram.

## Page 1 — Crêpes

| Fichier | État | Prompt (à compléter avec la phrase de style) |
|---|---|---|
| `crepe-nutella.png` | à refaire | A thin golden French crepe folded in quarters on a white plate, generously filled with melted chocolate hazelnut spread oozing out, light dusting of powdered sugar |
| `crepe-noisette.png` | provisoire | A thin golden crepe folded in quarters, filled with creamy light-brown pistachio-hazelnut spread oozing out, crushed hazelnuts sprinkled on top, on a white plate |
| `crepe-citron.png` | provisoire | A thin golden crepe folded in quarters, glazed with sugar and fresh lemon juice, a lemon half and lemon zest beside it, on a white plate |
| `crepe-sucre.png` | provisoire | A simple thin golden crepe folded in quarters, sprinkled with crystal sugar that glistens in the light, on a white plate |
| `crepe-jambon-fromage.png` | à refaire | A savory golden crepe folded into a square parcel, filled with sliced ham and melted stretchy cheese, cut open to show the filling, on a wooden board |
| `crepe-texas-jolof.png` | provisoire | A savory golden crepe rolled and cut in half, filled with smoked pulled chicken, red bell peppers and onions in a spicy orange sauce, on a wooden board |

## Page 1 — Poulet, wraps, snacks

| Fichier | État | Prompt |
|---|---|---|
| `wrap-poulet.png` | à refaire | A grilled flour tortilla wrap cut diagonally in two halves, filled with smoked chicken strips, lettuce, tomato and a creamy sauce, wrapped in kraft paper |
| `chicken-tenders.png` | à refaire | Five golden crispy breaded chicken tenders in a red and white paper basket, with a small cup of dipping sauce |
| `wings.png` | à refaire | Six glossy fried chicken wings coated in sticky barbecue glaze, sprinkled with sesame and spring onion, in a paper-lined basket |
| `chicken-pop-corn.png` | provisoire | Bite-size crispy popcorn chicken pieces overflowing from a red paper cone, a few pieces scattered on the table, small cup of sauce |
| `chicken-corndog.png` | provisoire | Two golden chicken corn dogs on wooden sticks, crispy batter, drizzled with ketchup and mustard zigzags, on kraft paper |
| `hot-dog.png` | à refaire | A classic hot dog in a soft toasted bun with a grilled sausage, ketchup and mustard zigzags and crispy onions, on kraft paper |
| `classic-french-fries.png` | à refaire | Golden crispy French fries in a red paper cone, lightly salted, a small cup of ketchup beside it |
| `cheesy-fries.png` | à refaire | Golden French fries in a paper tray covered with melted cheddar cheese sauce dripping, sprinkled with herbs |

## Page 2 — Sodas

Pour les sodas, le plus simple et le plus juste reste **une vraie photo de vos canettes**
(une IA ne reproduit pas les marques correctement). En attendant, prompt générique :

| Fichier | État | Prompt |
|---|---|---|
| `fanta.png` | provisoire | An ice-cold orange soda can without any logo, covered in condensation droplets, ice cubes and orange slices around |
| `sprite.png` | provisoire | An ice-cold green soda can without any logo, covered in condensation droplets, ice cubes and lime slices around |
| `coca.png` | provisoire | An ice-cold red soda can without any logo, covered in condensation droplets, ice cubes around |
| `coca-zero.png` | provisoire | An ice-cold black soda can with red accents and without any logo, covered in condensation droplets, ice cubes around |

## Page 2 — Jus naturels (une photo pour les deux tailles)

| Fichier | État | Prompt |
|---|---|---|
| `jus-bissap.png` | à refaire | A tall glass bottle and a glass of deep ruby-red Senegalese hibiscus juice (bissap) with ice and mint leaves, dried hibiscus flowers scattered around |
| `jus-bouye.png` | à refaire | A glass bottle and a glass of thick creamy white baobab fruit juice (bouye), a split baobab pod with white powdery pulp beside it |
| `jus-ditakh.png` | à refaire | A glass bottle and a glass of vivid green ditakh fruit juice (detarium), fresh round green ditakh fruits beside it |
| `lemonade-passion.png` | provisoire | A tall glass of passion fruit lemonade with ice, lemon slices and passion fruit seeds, halved passion fruits beside it |
| `jus-maad.png` | à refaire | A glass bottle and a glass of bright orange saba senegalensis juice (maad), opened orange maad fruits beside it |
| `jus-gingembre.png` | à refaire | A glass bottle and a glass of pale golden ginger juice with ice, fresh ginger root and lemon beside it |

## Page 2 — Boissons chaudes et eau (une photo pour les deux tailles)

| Fichier | État | Prompt |
|---|---|---|
| `the-menthe.png` | à refaire | Senegalese attaya mint tea poured from a small metal teapot into a small glass with a high foam layer, fresh mint leaves around |
| `cafe-touba.png` | à refaire | A small cup of dark Senegalese café Touba (spiced coffee with selim pepper), a few grains of djar spice beside it, steam rising |
| `chocolat-chaud.png` | provisoire | A large mug of rich hot chocolate topped with whipped cream and cocoa powder, steam rising, cozy winter mood |
| `cafe-nespresso.png` | provisoire | A short espresso in a small white cup on a saucer with thick golden crema, coffee beans scattered around |
| `eau-minerale.png` | à refaire | A chilled 50 cl plastic water bottle without label, condensation droplets, next to a glass of water with ice |

## Après génération

1. Renommer chaque image exactement comme dans la colonne « Fichier ».
2. La copier dans `fast_delicious_front/public/plats/` (remplacer l'ancienne).
3. Redéployer le front. Si l'ancienne photo s'affiche encore : Ctrl + F5.

Quand vous aurez les vraies photos, même procédure : il suffit de remplacer les fichiers.
