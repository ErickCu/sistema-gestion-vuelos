from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DestinoViewSet, SolicitudVueloViewSet, UserViewSet

router = DefaultRouter()
router.register(r'destinos', DestinoViewSet, basename='destino')
router.register(r'solicitudes', SolicitudVueloViewSet, basename='solicitud')
router.register(r'usuarios', UserViewSet, basename='usuario')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/', include('rest_framework.urls')),
]
