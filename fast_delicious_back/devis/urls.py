from rest_framework.routers import DefaultRouter

from .views import DemandeDevisViewSet

router = DefaultRouter()
router.register("", DemandeDevisViewSet, basename="devis")

urlpatterns = router.urls
