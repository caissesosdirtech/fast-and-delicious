from rest_framework import serializers

from .models import Categorie, GroupeChoix, Lieu, OptionAccompagnement, OptionChoix, Plat, TableRestaurant


class LieuSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lieu
        fields = ["id", "nom"]


class OptionAccompagnementSerializer(serializers.ModelSerializer):
    class Meta:
        model = OptionAccompagnement
        fields = ["id", "nom"]


class OptionChoixSerializer(serializers.ModelSerializer):
    class Meta:
        model = OptionChoix
        fields = ["id", "nom"]


class GroupeChoixSerializer(serializers.ModelSerializer):
    options = OptionChoixSerializer(many=True, read_only=True)

    class Meta:
        model = GroupeChoix
        fields = ["id", "nom", "obligatoire", "ordre", "options"]


class PlatSerializer(serializers.ModelSerializer):
    accompagnements = OptionAccompagnementSerializer(many=True, read_only=True)
    groupes_choix = GroupeChoixSerializer(many=True, read_only=True)

    class Meta:
        model = Plat
        fields = [
            "id", "nom", "description", "prix",
            "temps_preparation_min", "disponible", "image", "categorie",
            "accompagnements", "accompagnement_obligatoire", "groupes_choix",
        ]


def _voit_tout(request):
    """L'admin voit aussi les plats indisponibles (pour les réactiver) ; tous les autres non."""
    u = getattr(request, "user", None)
    return bool(u and u.is_authenticated and (u.is_staff or getattr(u, "role", "") == "admin"))


class CategorieSerializer(serializers.ModelSerializer):
    plats = serializers.SerializerMethodField()

    def get_plats(self, categorie):
        plats = [p for p in categorie.plats.all() if not p.archive]
        if not _voit_tout(self.context.get("request")):
            plats = [p for p in plats if p.disponible]
        return PlatSerializer(plats, many=True, context=self.context).data

    class Meta:
        model = Categorie
        fields = ["id", "nom", "ordre", "plats"]


class TableRestaurantSerializer(serializers.ModelSerializer):
    class Meta:
        model = TableRestaurant
        fields = ["id", "nom"]
