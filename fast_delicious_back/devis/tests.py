import datetime
import io

from django.core.management import call_command
from rest_framework.test import APITestCase

from accounts.models import Utilisateur
from menu.models import Categorie, Plat

from .models import DemandeDevis


def demande(**extra):
    return {
        "type_evenement": "GOUTER_ECOLE", "nom": "École Les Pitchouns", "telephone": "77 000 00 00",
        "date_evenement": (datetime.date.today() + datetime.timedelta(days=10)).isoformat(),
        "heure_debut": "15:00", "heure_fin": "17:30", "nombre_personnes": 60, "lieu": "Sacré-Cœur, Dakar", **extra,
    }


class DevisTests(APITestCase):
    def test_un_visiteur_peut_envoyer_une_demande_mais_pas_fixer_le_suivi(self):
        r = self.client.post("/api/devis/", demande(statut="ACCEPTE", montant_propose=1), format="json")
        self.assertEqual(r.status_code, 201)
        d = DemandeDevis.objects.get()
        self.assertEqual(d.statut, "NOUVEAU")
        self.assertIsNone(d.montant_propose)

    def test_date_passee_refusee(self):
        r = self.client.post("/api/devis/", demande(date_evenement="2020-01-01"), format="json")
        self.assertEqual(r.status_code, 400)

    def test_liste_reservee_a_l_admin(self):
        self.client.post("/api/devis/", demande(), format="json")
        self.assertEqual(self.client.get("/api/devis/").status_code, 401)
        caissiere = Utilisateur.objects.create_user("c", password="x", role="caissiere")
        self.client.force_authenticate(caissiere)
        self.assertEqual(self.client.get("/api/devis/").status_code, 403)
        admin = Utilisateur.objects.create_user("a", password="x", role="admin")
        self.client.force_authenticate(admin)
        self.assertEqual(len(self.client.get("/api/devis/").json()), 1)


class MenuTests(APITestCase):
    def test_mise_a_jour_du_menu_idempotente_et_anciens_plats_masques(self):
        ancienne = Categorie.objects.create(nom="Grillades", ordre=9)
        vieux = Plat.objects.create(categorie=ancienne, nom="Brochette", prix=2000)
        call_command("mettre_a_jour_menu", stdout=io.StringIO())
        n = Plat.objects.filter(disponible=True).count()
        call_command("mettre_a_jour_menu", stdout=io.StringIO())
        self.assertEqual(Plat.objects.filter(disponible=True).count(), n)
        self.assertEqual(n, 37)  # 29 produits, dont 8 en deux tailles
        vieux.refresh_from_db()
        self.assertFalse(vieux.disponible)
        self.assertEqual(Plat.objects.get(nom="Bissap · Grand").prix, 1000)

        # Le menu public n'affiche ni le plat masqué ni la rubrique vide
        noms = [c["nom"] for c in self.client.get("/api/menu/categories/").json()]
        self.assertNotIn("Grillades", noms)
        self.assertEqual(noms[0], "Crêpes")


class SuppressionPlatTests(APITestCase):
    def test_plat_deja_commande_archive_et_plat_neuf_supprime(self):
        from orders.models import Commande, LigneCommande

        cat = Categorie.objects.create(nom="Formules", ordre=1)
        formule = Plat.objects.create(categorie=cat, nom="Formule 2 — Diaytaar", prix=3000)
        neuf = Plat.objects.create(categorie=cat, nom="Test", prix=100)
        commande = Commande.objects.create()
        LigneCommande.objects.create(commande=commande, plat=formule, quantite=1)

        self.client.force_authenticate(Utilisateur.objects.create_user("a", password="x", role="admin"))
        self.assertEqual(self.client.delete(f"/api/menu/plats/{formule.id}/").status_code, 200)
        self.assertEqual(self.client.delete(f"/api/menu/plats/{neuf.id}/").status_code, 204)

        formule.refresh_from_db()
        self.assertTrue(formule.archive)
        self.assertFalse(Plat.objects.filter(id=neuf.id).exists())
        ids = [p["id"] for p in self.client.get("/api/menu/plats/").json()]
        self.assertNotIn(formule.id, ids)
        self.assertEqual(LigneCommande.objects.get().plat_id, formule.id)  # historique intact

    def test_rubrique_avec_plats_commandes_archivee(self):
        from orders.models import Commande, LigneCommande

        cat = Categorie.objects.create(nom="Formules", ordre=1)
        formule = Plat.objects.create(categorie=cat, nom="Formule 1", prix=3000)
        Plat.objects.create(categorie=cat, nom="Jamais commandé", prix=100)
        LigneCommande.objects.create(commande=Commande.objects.create(), plat=formule, quantite=1)

        self.client.force_authenticate(Utilisateur.objects.create_user("a", password="x", role="admin"))
        self.assertEqual(self.client.delete(f"/api/menu/categories/{cat.id}/").status_code, 200)
        self.assertEqual([c["nom"] for c in self.client.get("/api/menu/categories/").json()], [])
        self.assertEqual(list(Plat.objects.values_list("nom", flat=True)), ["Formule 1"])


class HorairesDevisTests(APITestCase):
    def test_heures_debut_et_fin(self):
        r = self.client.post("/api/devis/", demande(), format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json()["heure_fin"], "17:30:00")
        r = self.client.post("/api/devis/", demande(heure_fin="15:00"), format="json")
        self.assertEqual(r.status_code, 400)
        # soirée qui finit après minuit : acceptée
        r = self.client.post("/api/devis/", demande(heure_debut="20:00", heure_fin="01:00"), format="json")
        self.assertEqual(r.status_code, 201)
