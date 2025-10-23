from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from datetime import date, timedelta
from .models import SolicitudVuelo
import logging

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def enviar_notificacion_vuelo(self, solicitud_id):
    """
    Tarea para enviar notificación por email al usuario 2 días antes del vuelo.
    """
    try:
        solicitud = SolicitudVuelo.objects.select_related('usuario', 'destino').get(id=solicitud_id)
        
        # Verificar si ya se envió la notificación
        if solicitud.notificacion_enviada:
            logger.info(f"Notificación ya enviada para solicitud {solicitud_id}")
            return f"Notificación ya enviada para solicitud {solicitud_id}"

        # Verificar si está en el período de notificación
        if not solicitud.puede_enviar_notificacion():
            logger.info(f"Solicitud {solicitud_id} no cumple condiciones para notificación")
            return f"Solicitud {solicitud_id} no cumple condiciones para notificación"

        # Preparar el email
        subject = f'Recordatorio: Tu vuelo a {solicitud.destino.nombre} está próximo'
        message = f"""
Hola {solicitud.usuario.first_name or solicitud.usuario.username},

Este es un recordatorio de que tu vuelo está próximo:

Destino: {solicitud.destino.nombre}
Fecha de viaje: {solicitud.fecha_viaje.strftime('%d/%m/%Y')}
Estado: {solicitud.get_estado_display()}

¡No olvides preparar tu equipaje y verificar tu documentación!

Saludos,
Sistema de Gestión de Vuelos
        """

        # Enviar email
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[solicitud.usuario.email],
            fail_silently=False,
        )

        # Marcar como enviada
        solicitud.notificacion_enviada = True
        solicitud.save(update_fields=['notificacion_enviada'])

        logger.info(f"Notificación enviada exitosamente para solicitud {solicitud_id}")
        return f"Notificación enviada exitosamente a {solicitud.usuario.email}"

    except SolicitudVuelo.DoesNotExist:
        logger.error(f"Solicitud {solicitud_id} no existe")
        return f"Solicitud {solicitud_id} no existe"

    except Exception as exc:
        logger.error(f"Error enviando notificación para solicitud {solicitud_id}: {str(exc)}")
        # Reintentar la tarea
        raise self.retry(exc=exc, countdown=60 * 5)  # Reintentar en 5 minutos


@shared_task
def verificar_y_enviar_notificaciones():
    """
    Tarea periódica que verifica todas las solicitudes reservadas
    y envía notificaciones para aquellas que están a 2 días del vuelo.
    """
    try:
        # Calcular el rango de fechas (2 días desde hoy)
        fecha_limite = date.today() + timedelta(days=2)
        
        # Buscar solicitudes reservadas que necesitan notificación
        solicitudes = SolicitudVuelo.objects.filter(
            estado='RESERVADA',
            fecha_viaje__lte=fecha_limite,
            fecha_viaje__gte=date.today(),
            notificacion_enviada=False
        )

        count = 0
        for solicitud in solicitudes:
            if solicitud.puede_enviar_notificacion():
                enviar_notificacion_vuelo.delay(solicitud.id)
                count += 1

        logger.info(f"Se programaron {count} notificaciones para envío")
        return f"Se programaron {count} notificaciones"

    except Exception as exc:
        logger.error(f"Error en verificación de notificaciones: {str(exc)}")
        raise exc
