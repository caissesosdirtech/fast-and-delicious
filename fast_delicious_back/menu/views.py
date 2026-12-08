from django.db import transaction
from django.db.models import ProtectedError
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response

from .models import Categorie, Lieu, Plat, TableRestaurant
from .serializers import CategorieSerializer, LieuSerializer, PlatSerializer, TableRestaurantSerializer


class EcritureAdmin(permissions.BasePermission):
    """Écriture réservée à l'admin : accepte le rôle métier « admin » OU un compte Django
    staff/superuser (is_staff). Évite que l'ajout/suppression échoue silencieusement quand
    l'admin a role='admin' mais pas is_staff."""

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and (getattr(u, "role", "") == "admin" or u.is_staff))


class LieuViewSet(viewsets.ModelViewSet):
    """CRUD sur les lieux/événements. Lecture publique (menu client, pour choisir son site),
    écriture réservée à l'admin."""

    queryset = Lieu.objects.all()
    serializer_class = LieuSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [EcritureAdmin()]


class CategorieViewSet(viewsets.ModelViewSet):
    """CRUD sur les catégories. Lecture publique (menu client), écriture réservée à l'admin."""

    serializer_class = CategorieSerializer

    def get_queryset(self):
        qs = Categorie.objects.filter(archive=False).prefetch_related(
            "plats__accompagnements", "plats__groupes_choix__options"
        )
        # Côté public, une rubrique sans aucun plat disponible n'est pas affichée.
        u = self.request.user
        voit_tout = u.is_authenticated and (u.is_staff or getattr(u, "role", "") == "admin")
        if not voit_tout and self.action == "list":
            qs = qs.filter(plats__disponible=True).distinct()
        return qs

    def destroy(self, request, *args, **kwargs):
        """Supprime la rubrique et ses plats. Si certains plats figurent dans des commandes,
        on supprime ceux qui peuvent l'être et on archive le reste (rubrique comprise)."""
        categorie = self.get_object()
        try:
            with transaction.atomic():
                categorie.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ProtectedError:
            for plat in categorie.plats.all():
                try:
                    with transaction.atomic():
                        plat.delete()
                except ProtectedError:
                    plat.archive = True
                    plat.disponible = False
                    plat.save(update_fields=["archive", "disponible"])
            categorie.archive = True
            categorie.save(update_fields=["archive"])
            return Response({"archive": True}, status=status.HTTP_200_OK)

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [EcritureAdmin()]


class PlatViewSet(viewsets.ModelViewSet):
    """CRUD sur les plats. Lecture publique (uniquement les disponibles), écriture réservée à l'admin.
    L'admin voit aussi les plats indisponibles, pour pouvoir les réactiver.
    """

    serializer_class = PlatSerializer

    def get_queryset(self):
        u = self.request.user
        plats = Plat.objects.filter(archive=False)
        if u.is_authenticated and (u.is_staff or getattr(u, "role", "") == "admin"):
            return plats
        return plats.filter(disponible=True)

    def destroy(self, request, *args, **kwargs):
        """Supprime le plat. S'il figure déjà dans des commandes, la base refuse la suppression
        (historique et statistiques) : on l'archive alors — il disparaît de l'admin et du menu."""
        plat = self.get_object()
        try:
            with transaction.atomic():
                plat.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ProtectedError:
            plat.archive = True
            plat.disponible = False
            plat.save(update_fields=["archive", "disponible"])
            return Response({"archive": True}, status=status.HTTP_200_OK)

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [EcritureAdmin()]


class TableRestaurantViewSet(viewsets.ModelViewSet):
    """CRUD sur les tables/stands référencés. Lecture publique, écriture réservée à l'admin."""

    queryset = TableRestaurant.objects.all()
    serializer_class = TableRestaurantSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [EcritureAdmin()]
