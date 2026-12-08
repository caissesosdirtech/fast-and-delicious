from rest_framework import mixins, permissions, viewsets
from rest_framework.throttling import AnonRateThrottle

from .models import DemandeDevis
from .serializers import DemandeDevisAdminSerializer, DemandeDevisPublicSerializer


class EstAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and (getattr(u, "role", "") == "admin" or u.is_staff))


class LimiteDemandesDevis(AnonRateThrottle):
    """Anti-spam : 10 demandes par heure et par adresse IP."""
    rate = "10/hour"
    scope = "devis"


class DemandeDevisViewSet(mixins.CreateModelMixin, mixins.ListModelMixin,
                          mixins.RetrieveModelMixin, mixins.UpdateModelMixin,
                          mixins.DestroyModelMixin, viewsets.GenericViewSet):
    """POST public (formulaire du site) ; lecture, suivi et suppression réservés à l'admin.

    GET /api/devis/?statut=NOUVEAU filtre par statut.
    """

    queryset = DemandeDevis.objects.all()

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [EstAdmin()]

    def get_throttles(self):
        if self.action == "create":
            return [LimiteDemandesDevis()]
        return []

    def get_serializer_class(self):
        if self.action == "create":
            return DemandeDevisPublicSerializer
        return DemandeDevisAdminSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        statut = self.request.query_params.get("statut")
        if statut:
            qs = qs.filter(statut=statut)
        return qs
