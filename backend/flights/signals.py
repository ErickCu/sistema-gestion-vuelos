from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from .models import SolicitudVuelo
from .tasks import enviar_notificacion_vuelo


@receiver(post_save, sender=SolicitudVuelo)
def verificar_notificacion_al_guardar(sender, instance, created, **kwargs):
    """
    Signal que verifica si se debe enviar notificación cuando se guarda una solicitud.
    Se activa cuando una solicitud cambia a estado RESERVADA.
    """
    if not created and instance.estado == 'RESERVADA':
        # Verificar si puede enviar notificación inmediatamente
        if instance.puede_enviar_notificacion():
            enviar_notificacion_vuelo.delay(instance.id)
