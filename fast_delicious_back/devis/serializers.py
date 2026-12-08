import datetime

from rest_framework import serializers

from .models import DemandeDevis

CHAMPS_CLIENT = [
    "type_evenement", "precision_evenement", "nom", "telephone", "email",
    "date_evenement", "heure_debut", "heure_fin", "nombre_personnes", "lieu", "livraison",
    "budget_indicatif", "produits_souhaites", "message",
]


class DemandeDevisPublicSerializer(serializers.ModelSerializer):
    """Ce que le client peut envoyer. Les champs de suivi (statut, montant, note) sont exclus."""

    class Meta:
        model = DemandeDevis
        fields = ["id", *CHAMPS_CLIENT]
        read_only_fields = ["id"]

    def validate_date_evenement(self, valeur):
        if valeur < datetime.date.today():
            raise serializers.ValidationError("La date de l'événement est déjà passée.")
        return valeur

    def validate_nombre_personnes(self, valeur):
        if valeur < 1 or valeur > 5000:
            raise serializers.ValidationError("Indique un nombre de personnes entre 1 et 5000.")
        return valeur

    def validate(self, data):
        debut, fin = data.get("heure_debut"), data.get("heure_fin")
        if debut and fin and debut == fin:
            raise serializers.ValidationError({"heure_fin": "L'heure de fin doit être différente de l'heure de début."})
        return data

    def validate_telephone(self, valeur):
        chiffres = "".join(c for c in valeur if c.isdigit())
        if len(chiffres) < 7:
            raise serializers.ValidationError("Numéro de téléphone incomplet.")
        return valeur.strip()


class DemandeDevisAdminSerializer(serializers.ModelSerializer):
    type_evenement_label = serializers.CharField(source="get_type_evenement_display", read_only=True)
    statut_label = serializers.CharField(source="get_statut_display", read_only=True)

    class Meta:
        model = DemandeDevis
        fields = [
            "id", *CHAMPS_CLIENT, "type_evenement_label",
            "statut", "statut_label", "montant_propose", "note_interne", "cree_le", "modifie_le",
        ]
        # L'équipe ne modifie que le suivi ; la demande du client reste telle qu'envoyée.
        read_only_fields = ["id", *CHAMPS_CLIENT, "cree_le", "modifie_le"]
