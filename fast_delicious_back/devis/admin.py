from django.contrib import admin

from .models import DemandeDevis


@admin.register(DemandeDevis)
class DemandeDevisAdmin(admin.ModelAdmin):
    list_display = ["id", "cree_le", "type_evenement", "nom", "telephone", "date_evenement",
                    "nombre_personnes", "statut", "montant_propose"]
    list_filter = ["statut", "type_evenement", "date_evenement"]
    search_fields = ["nom", "telephone", "email", "lieu", "message"]
    list_editable = ["statut"]
    date_hierarchy = "date_evenement"
