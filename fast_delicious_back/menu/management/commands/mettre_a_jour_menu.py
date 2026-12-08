"""Met en place le menu Fast & Delicious (décembre 2026) en une commande.

    python manage.py mettre_a_jour_menu            # applique le nouveau menu
    python manage.py mettre_a_jour_menu --essai    # affiche ce qui changerait, sans rien modifier

Ce que fait la commande :
- crée les catégories manquantes et range chaque produit dans la bonne catégorie ;
- crée les produits manquants, ou met à jour le prix et la catégorie de ceux qui existent déjà
  (reconnus par leur nom, avec quelques anciens noms en alias) ;
- rend INDISPONIBLES tous les autres plats (anciennes formules, fataya, pain thon...).
  Rien n'est supprimé : l'historique des commandes et les statistiques restent intacts,
  et un plat masqué peut être réactivé depuis l'admin.

Tailles : un produit vendu en deux tailles est enregistré en deux plats nommés
« <Nom> · Petit » et « <Nom> · Grand ». Le menu client les regroupe sur une seule carte
avec un sélecteur de taille ; la caisse, la cuisine et les statistiques les voient
comme deux produits distincts, ce qui garde des totaux justes.

Relançable sans risque : elle ne crée jamais de doublon.
"""

import unicodedata
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from menu.models import Categorie, Plat


def _norm(texte):
    """minuscules, sans accents ni ponctuation, espaces simples — pour comparer des noms."""
    t = unicodedata.normalize("NFD", (texte or "").lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = "".join(c if c.isalnum() else " " for c in t)
    return " ".join(t.split())


PETIT, GRAND = "Petit", "Grand"

# (catégorie, ordre, [ (nom, prix FCFA, description, temps de préparation, anciens noms) ... ])
# Un prix sous forme de tuple (petit, grand) crée les deux tailles.
MENU = [
    ("Crêpes", 1, [
        ("Crêpe Nutella", 1500, "", 6, ["crepe nutella"]),
        ("Crêpe Noisette (El Mordjene)", 1500, "Pâte à tartiner El Mordjene", 6,
         ["crepe nutella el mordjene", "crepe el mordjene", "crepe noisette"]),
        ("Crêpe au citron", 1000, "", 5, ["crepe citron"]),
        ("Crêpe au sucre", 1000, "", 5, ["crepe sucre"]),
        ("Crêpe Jambon fromage", 2500, "", 7, ["crepe jambon fromage"]),
        ("Crêpe Texas Jolof", 2500, "Poulet fumé", 8, ["crepe texas jolof"]),
    ]),
    ("Poulet & Wraps", 2, [
        ("Wrap Texas Jolof", 3000, "Tortilla au poulet", 10,
         ["wrap poulet", "wrap texas jolof", "tortilla poulet fume"]),
        ("Chicken Tenders", 3000, "", 10, ["chicken tenders"]),
        ("Chicken Wings", 3000, "", 12, ["chicken wings", "wings"]),
        ("Chicken Pop Corn", 3000, "", 10, ["chicken pop corn", "chicken popcorn"]),
        ("Chicken Corndog", 1500, "", 8, ["chicken corndog", "corn dog", "corndog"]),
    ]),
    ("Hot-dog & Frites", 3, [
        ("Hotdog", 1500, "", 6, ["hot dog", "hotdog"]),
        ("Frites classiques", 1000, "", 7, ["frites", "frites classique", "frites classiques", "classic french fries"]),
        ("Frites fromage", 1500, "", 8, ["frites fromage", "cheesy fries"]),
    ]),
    ("Sodas", 4, [
        ("Fanta", 1000, "", 1, ["fanta"]),
        ("Sprite", 1000, "", 1, ["sprite"]),
        ("Coca Zéro", 1000, "", 1, ["coca zero"]),
        ("Coca", 1000, "", 1, ["coca", "coca normal", "coca cola"]),
    ]),
    ("Jus naturels", 5, [
        ("Bissap", (500, 1000), "Hibiscus", 1, []),
        ("Bouye", (500, 1000), "Pain de singe (baobab)", 1, []),
        ("Ditakh", (500, 1000), "", 1, []),
        ("Lemonade passion", (500, 1000), "", 1, []),
        ("Maad", (500, 1000), "", 1, []),
        ("Gingembre", (500, 1000), "", 1, []),
    ]),
    ("Boissons chaudes & eau", 6, [
        ("Thé à la menthe", (300, 500), "", 3, []),
        ("Café Touba", (300, 500), "", 3, []),
        ("Chocolat chaud", 1500, "", 4, ["chocolat chaud"]),
        ("Café Nespresso", 1500, "", 3, ["cafe nespresso", "nespresso"]),
        ("Eau", 500, "", 1, ["eau", "eau minerale"]),
    ]),
]


def _lignes_a_creer():
    """Déplie le menu : une entrée par plat réel (les tailles deviennent deux plats)."""
    for cat_nom, ordre, produits in MENU:
        for nom, prix, description, temps, alias in produits:
            if isinstance(prix, tuple):
                for taille, p in zip((PETIT, GRAND), prix):
                    yield cat_nom, ordre, f"{nom} · {taille}", p, description, temps, []
            else:
                yield cat_nom, ordre, nom, prix, description, temps, alias


class Command(BaseCommand):
    help = "Applique le menu Fast & Delicious : crée/met à jour les produits et masque les anciens."

    def add_arguments(self, parser):
        parser.add_argument("--essai", action="store_true", help="Affiche les changements sans les enregistrer.")

    def handle(self, *args, essai=False, **options):
        with transaction.atomic():
            self._appliquer(essai)
            if essai:
                transaction.set_rollback(True)
                self.stdout.write(self.style.WARNING("\nMode essai : aucune modification enregistrée."))

    def _appliquer(self, essai):
        categories = {_norm(c.nom): c for c in Categorie.objects.all()}
        plats_restants = {p.id: p for p in Plat.objects.all()}
        par_nom = {}
        for p in plats_restants.values():
            par_nom.setdefault(_norm(p.nom), p)

        gardes, crees, modifies = set(), 0, 0

        for cat_nom, ordre, nom, prix, description, temps, alias in _lignes_a_creer():
            cat = categories.get(_norm(cat_nom))
            if cat is None:
                cat = Categorie.objects.create(nom=cat_nom, ordre=ordre)
                categories[_norm(cat_nom)] = cat
                self.stdout.write(self.style.WARNING(f"Catégorie créée : {cat_nom}"))
            elif cat.ordre != ordre or cat.archive:
                cat.ordre = ordre
                cat.archive = False
                cat.save(update_fields=["ordre", "archive"])

            # Retrouve le plat par son nom exact, sinon par un de ses anciens noms
            plat = None
            for cle in [_norm(nom), *alias]:
                candidat = par_nom.get(_norm(cle))
                if candidat and candidat.id not in gardes:
                    plat = candidat
                    break

            if plat is None:
                plat = Plat.objects.create(
                    categorie=cat, nom=nom, prix=Decimal(prix), description=description,
                    temps_preparation_min=temps, disponible=True,
                )
                crees += 1
                self.stdout.write(self.style.SUCCESS(f"  + créé      : {nom} — {prix} F ({cat_nom})"))
            else:
                changements = []
                if plat.nom != nom:
                    changements.append(f"nom « {plat.nom} » → « {nom} »")
                    plat.nom = nom
                if plat.prix != Decimal(prix):
                    changements.append(f"prix {plat.prix:.0f} → {prix} F")
                    plat.prix = Decimal(prix)
                if plat.categorie_id != cat.id:
                    changements.append(f"catégorie → {cat_nom}")
                    plat.categorie = cat
                if not plat.disponible or plat.archive:
                    changements.append("réactivé")
                    plat.disponible = True
                    plat.archive = False
                if description and not plat.description:
                    plat.description = description
                if changements:
                    plat.save()
                    modifies += 1
                    self.stdout.write(f"  ~ mis à jour : {nom} ({', '.join(changements)})")
                else:
                    self.stdout.write(f"  = inchangé  : {nom}")

            gardes.add(plat.id)

        # Tout ce qui n'est pas dans le nouveau menu est masqué (jamais supprimé)
        masques = 0
        for p in plats_restants.values():
            if p.id not in gardes and p.disponible:
                p.disponible = False
                p.save(update_fields=["disponible"])
                masques += 1
                self.stdout.write(f"  - masqué    : {p.nom}")

        self.stdout.write(self.style.SUCCESS(
            f"\nMenu appliqué : {crees} créé(s), {modifies} mis à jour, {masques} ancien(s) plat(s) masqué(s). "
            f"Total au menu : {len(gardes)} produits."
        ))
