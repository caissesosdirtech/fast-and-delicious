from django.db import models


class DemandeDevis(models.Model):
    """Demande de devis envoyée depuis le site pour un événement (goûter d'école, entreprise...).
    L'équipe la traite dans l'espace admin : appel / WhatsApp, montant proposé, suivi du statut."""

    class TypeEvenement(models.TextChoices):
        GOUTER_ECOLE = "GOUTER_ECOLE", "Goûter d'école"
        ENTREPRISE = "ENTREPRISE", "Événement d'entreprise"
        FAMILIAL = "FAMILIAL", "Événement familial"
        PIQUE_NIQUE = "PIQUE_NIQUE", "Pique-nique"

    class Statut(models.TextChoices):
        NOUVEAU = "NOUVEAU", "Nouveau"
        EN_COURS = "EN_COURS", "En cours"
        ENVOYE = "ENVOYE", "Devis envoyé"
        ACCEPTE = "ACCEPTE", "Accepté"
        REFUSE = "REFUSE", "Refusé / sans suite"

    type_evenement = models.CharField(max_length=20, choices=TypeEvenement.choices)
    precision_evenement = models.CharField(
        max_length=60, blank=True,
        help_text="Pour un événement familial : anniversaire, rencontre, soirée jeux...",
    )
    nom = models.CharField("nom / structure", max_length=120)
    telephone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    date_evenement = models.DateField()
    heure_debut = models.TimeField("heure de début", null=True, blank=True)
    heure_fin = models.TimeField("heure de fin", null=True, blank=True,
                                 help_text="Peut être après minuit (ex : soirée de 20 h à 1 h).")
    nombre_personnes = models.PositiveIntegerField()
    lieu = models.CharField("lieu de l'événement", max_length=200)
    livraison = models.BooleanField("livraison / service sur place souhaité", default=True)
    budget_indicatif = models.PositiveIntegerField("budget indicatif (FCFA)", null=True, blank=True)
    produits_souhaites = models.CharField(max_length=300, blank=True,
                                          help_text="Crêpes, chicken, jus naturels... (cases cochées par le client)")
    message = models.TextField(blank=True)

    statut = models.CharField(max_length=10, choices=Statut.choices, default=Statut.NOUVEAU)
    montant_propose = models.PositiveIntegerField("montant proposé (FCFA)", null=True, blank=True)
    note_interne = models.TextField(blank=True, help_text="Visible uniquement par l'équipe.")

    cree_le = models.DateTimeField(auto_now_add=True)
    modifie_le = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-cree_le"]
        verbose_name = "demande de devis"
        verbose_name_plural = "demandes de devis"

    def __str__(self):
        return f"Devis #{self.id} — {self.get_type_evenement_display()} — {self.nom}"
