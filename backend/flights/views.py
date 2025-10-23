from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.core.cache import cache
from django.utils import timezone
from django.contrib.auth.models import User
from .models import Destino, SolicitudVuelo
from .serializers import (
    DestinoSerializer,
    SolicitudVueloSerializer,
    SolicitudVueloCreateSerializer,
    MarcarReservadaSerializer,
    UserSerializer
)


class DestinoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar destinos (ciudades de Ecuador).
    Implementa cache en Redis para optimizar las consultas.
    """
    queryset = Destino.objects.all()
    serializer_class = DestinoSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def list(self, request, *args, **kwargs):
        """
        Lista todos los destinos activos con cache de Redis.
        """
        cache_key = 'destinos_activos_list'
        cached_data = cache.get(cache_key)

        if cached_data is not None:
            return Response(cached_data)

        # Si no está en cache, consultar la base de datos
        queryset = self.get_queryset().filter(activo=True)
        serializer = self.get_serializer(queryset, many=True)
        
        # Guardar en cache por 5 minutos
        cache.set(cache_key, serializer.data, timeout=300)
        
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        """Crear un nuevo destino y limpiar cache"""
        response = super().create(request, *args, **kwargs)
        cache.delete('destinos_activos_list')
        return response

    def update(self, request, *args, **kwargs):
        """Actualizar destino y limpiar cache"""
        response = super().update(request, *args, **kwargs)
        cache.delete('destinos_activos_list')
        return response

    def destroy(self, request, *args, **kwargs):
        """Eliminar destino y limpiar cache"""
        response = super().destroy(request, *args, **kwargs)
        cache.delete('destinos_activos_list')
        return response

    @action(detail=False, methods=['get'])
    def activos(self, request):
        """Endpoint para obtener solo destinos activos"""
        return self.list(request)


class SolicitudVueloViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar solicitudes de vuelo.
    """
    queryset = SolicitudVuelo.objects.select_related('usuario', 'destino', 'operador_reserva').all()
    permission_classes = [permissions.AllowAny]  # Permitir acceso sin autenticación

    def get_serializer_class(self):
        if self.action == 'create':
            return SolicitudVueloCreateSerializer
        return SolicitudVueloSerializer

    def get_queryset(self):
        """
        Filtrar solicitudes según el usuario:
        - Usuarios normales solo ven sus propias solicitudes
        - Staff puede ver todas las solicitudes
        """
        queryset = super().get_queryset()
        if self.request.user.is_authenticated and not self.request.user.is_staff:
            queryset = queryset.filter(usuario=self.request.user)
        return queryset

    def perform_create(self, serializer):
        """Asignar automáticamente el usuario autenticado o el admin por defecto"""
        if self.request.user.is_authenticated:
            serializer.save(usuario=self.request.user)
        else:
            # En modo desarrollo sin autenticación, usar el usuario admin por defecto
            admin_user = User.objects.filter(is_superuser=True).first()
            if admin_user:
                serializer.save(usuario=admin_user)
            else:
                # Si no hay admin, crear un usuario temporal
                temp_user, _ = User.objects.get_or_create(
                    username='usuario_temporal',
                    defaults={'email': 'temp@example.com'}
                )
                serializer.save(usuario=temp_user)

    @action(detail=False, methods=['get'])
    def pendientes(self, request):
        """Obtener solicitudes pendientes (solo para operadores/staff)"""
        if request.user.is_authenticated and not request.user.is_staff:
            return Response(
                {'error': 'No tienes permiso para ver solicitudes pendientes'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        solicitudes = self.get_queryset().filter(estado='PENDIENTE')
        serializer = self.get_serializer(solicitudes, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def mis_solicitudes(self, request):
        """Obtener todas las solicitudes del usuario autenticado o todas en modo desarrollo"""
        if request.user.is_authenticated:
            solicitudes = SolicitudVuelo.objects.filter(
                usuario=request.user
            ).select_related('destino', 'operador_reserva')
        else:
            # En modo desarrollo sin autenticación, mostrar todas las solicitudes
            solicitudes = SolicitudVuelo.objects.all().select_related('destino', 'operador_reserva')
        
        serializer = self.get_serializer(solicitudes, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def marcar_reservada(self, request, pk=None):
        """
        Marcar una solicitud como reservada (solo para operadores/staff).
        """
        if not request.user.is_staff:
            return Response(
                {'error': 'No tienes permiso para reservar solicitudes'},
                status=status.HTTP_403_FORBIDDEN
            )

        solicitud = self.get_object()
        
        if solicitud.estado != 'PENDIENTE':
            return Response(
                {'error': f'Solo se pueden reservar solicitudes pendientes. Estado actual: {solicitud.estado}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = MarcarReservadaSerializer(data=request.data)
        if serializer.is_valid():
            solicitud.estado = 'RESERVADA'
            solicitud.operador_reserva = request.user
            solicitud.fecha_reserva = timezone.now()
            
            if serializer.validated_data.get('notas'):
                solicitud.notas = serializer.validated_data['notas']
            
            solicitud.save()

            return Response(
                SolicitudVueloSerializer(solicitud).data,
                status=status.HTTP_200_OK
            )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'])
    def detalle(self, request, pk=None):
        """Obtener detalle completo de una solicitud"""
        solicitud = self.get_object()
        serializer = self.get_serializer(solicitud)
        return Response(serializer.data)


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para obtener información de usuarios.
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Obtener información del usuario autenticado o usuario temporal"""
        if request.user.is_authenticated:
            serializer = self.get_serializer(request.user)
            return Response(serializer.data)
        else:
            # Devolver usuario temporal para modo desarrollo sin autenticación
            admin_user = User.objects.filter(is_superuser=True).first()
            if admin_user:
                serializer = self.get_serializer(admin_user)
                return Response(serializer.data)
            else:
                # Usuario temporal por defecto
                return Response({
                    'id': 0,
                    'username': 'invitado',
                    'email': 'invitado@example.com',
                    'first_name': 'Usuario',
                    'last_name': 'Invitado',
                    'is_staff': False
                })
