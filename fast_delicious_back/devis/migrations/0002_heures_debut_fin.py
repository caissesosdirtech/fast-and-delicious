from django.db import migrations, models


class Migration(migrations.Migration):
    """Une seule heure → heure de début + heure de fin (les heures déjà saisies deviennent l'heure de début)."""

    dependencies = [("devis", "0001_initial")]

    operations = [
        migrations.RenameField("demandedevis", "heure_evenement", "heure_debut"),
        migrations.AlterField(
            "demandedevis", "heure_debut",
            models.TimeField(blank=True, null=True, verbose_name="heure de début"),
        ),
        migrations.AddField(
            "demandedevis", "heure_fin",
            models.TimeField(blank=True, null=True, verbose_name="heure de fin",
                             help_text="Peut être après minuit (ex : soirée de 20 h à 1 h)."),
        ),
    ]
