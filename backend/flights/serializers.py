from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Destino, SolicitudVuelo
from datetime import date


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['id']


class DestinoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Destino
        fields = ['id', 'nombre', 'codigo', 'descripcion', 'activo', 'fecha_creacion', 'fecha_actualizacion']
        read_only_fields = ['id', 'fecha_creacion', 'fecha_actualizacion']

    def validate_nombre(self, value):
        """Validar que el nombre no esté vacío"""
        if not value or not value.strip():
            raise serializers.ValidationError("El nombre del destino no puede estar vacío.")
        return value.strip()

    def validate_codigo(self, value):
        """Validar que el código no esté vacío y sea válido"""
        if not value or not value.strip():
            raise serializers.ValidationError("El código del destino no puede estar vacío.")
        return value.strip().upper()


class SolicitudVueloSerializer(serializers.ModelSerializer):
    usuario_info = UserSerializer(source='usuario', read_only=True)
    destino_info = DestinoSerializer(source='destino', read_only=True)
    operador_info = UserSerializer(source='operador_reserva', read_only=True)

    class Meta:
        model = SolicitudVuelo
        fields = [
            'id', 'usuario', 'usuario_info', 'destino', 'destino_info',
            'fecha_viaje', 'estado', 'notas', 'fecha_creacion',
            'fecha_actualizacion', 'operador_reserva', 'operador_info',
            'fecha_reserva', 'notificacion_enviada'
        ]
        read_only_fields = [
            'id', 'fecha_creacion', 'fecha_actualizacion',
            'operador_reserva', 'fecha_reserva', 'notificacion_enviada'
        ]

    def validate_fecha_viaje(self, value):
        """Validar que la fecha de viaje sea futura"""
        if value < date.today():
            raise serializers.ValidationError("La fecha de viaje no puede ser en el pasado.")
        return value

    def validate_destino(self, value):
        """Validar que el destino esté activo"""
        if not value.activo:
            raise serializers.ValidationError("El destino seleccionado no está disponible.")
        return value

    def validate(self, data):
        """Validaciones a nivel de objeto"""
        # Si es una actualización y se está cambiando el estado a RESERVADA
        if self.instance and data.get('estado') == 'RESERVADA':
            if self.instance.estado == 'RESERVADA':
                raise serializers.ValidationError("Esta solicitud ya está reservada.")
        
        return data


class SolicitudVueloCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SolicitudVuelo
        fields = ['destino', 'fecha_viaje', 'notas']

    def validate_fecha_viaje(self, value):
        """Validar que la fecha de viaje sea futura"""
        if value < date.today():
            raise serializers.ValidationError("La fecha de viaje no puede ser en el pasado.")
        return value

    def validate_destino(self, value):
        """Validar que el destino esté activo"""
        if not value.activo:
            raise serializers.ValidationError("El destino seleccionado no está disponible.")
        return value


class MarcarReservadaSerializer(serializers.Serializer):
    """Serializer para marcar una solicitud como reservada"""
    notas = serializers.CharField(required=False, allow_blank=True)
