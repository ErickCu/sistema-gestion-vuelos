from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator
from datetime import date


class Destino(models.Model):
    """
    Modelo para almacenar las ciudades de Ecuador disponibles como destinos.
    """
    nombre = models.CharField(max_length=100, unique=True)
    codigo = models.CharField(max_length=10, unique=True)
    descripcion = models.TextField(blank=True, null=True)
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['nombre']
        verbose_name = 'Destino'
        verbose_name_plural = 'Destinos'

    def __str__(self):
        return f"{self.nombre} ({self.codigo})"


class SolicitudVuelo(models.Model):
    """
    Modelo para almacenar las solicitudes de vuelo realizadas por los usuarios.
    """
    ESTADO_CHOICES = [
        ('PENDIENTE', 'Pendiente'),
        ('RESERVADA', 'Reservada'),
        ('CANCELADA', 'Cancelada'),
    ]

    usuario = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='solicitudes_vuelo',
        verbose_name='Usuario'
    )
    destino = models.ForeignKey(
        Destino,
        on_delete=models.PROTECT,
        related_name='solicitudes',
        verbose_name='Destino'
    )
    fecha_viaje = models.DateField(
        validators=[MinValueValidator(limit_value=date.today)],
        verbose_name='Fecha de Viaje'
    )
    estado = models.CharField(
        max_length=20,
        choices=ESTADO_CHOICES,
        default='PENDIENTE',
        verbose_name='Estado'
    )
    notas = models.TextField(blank=True, null=True, verbose_name='Notas')
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    operador_reserva = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reservas_gestionadas',
        verbose_name='Operador que gestionó la reserva'
    )
    fecha_reserva = models.DateTimeField(null=True, blank=True)
    notificacion_enviada = models.BooleanField(default=False)

    class Meta:
        ordering = ['-fecha_creacion']
        verbose_name = 'Solicitud de Vuelo'
        verbose_name_plural = 'Solicitudes de Vuelo'
        indexes = [
            models.Index(fields=['estado', 'fecha_viaje']),
            models.Index(fields=['usuario']),
        ]

    def __str__(self):
        return f"Solicitud #{self.id} - {self.usuario.username} - {self.destino.nombre} - {self.fecha_viaje}"

    def puede_enviar_notificacion(self):
        """
        Verifica si se puede enviar notificación (2 días antes del vuelo y estado reservada)
        """
        from datetime import timedelta
        dias_restantes = (self.fecha_viaje - date.today()).days
        return (
            self.estado == 'RESERVADA' and
            dias_restantes <= 2 and
            dias_restantes >= 0 and
            not self.notificacion_enviada
        )
