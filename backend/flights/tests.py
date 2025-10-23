from django.test import TestCase
from django.contrib.auth.models import User
from datetime import date, timedelta
from .models import Destino, SolicitudVuelo


class DestinoModelTest(TestCase):
    def setUp(self):
        self.destino = Destino.objects.create(
            nombre='Quito',
            codigo='UIO',
            descripcion='Capital del Ecuador',
            activo=True
        )

    def test_destino_creation(self):
        """Prueba la creación de un destino"""
        self.assertEqual(self.destino.nombre, 'Quito')
        self.assertEqual(self.destino.codigo, 'UIO')
        self.assertTrue(self.destino.activo)

    def test_destino_str(self):
        """Prueba la representación en string del destino"""
        self.assertEqual(str(self.destino), 'Quito (UIO)')

    def test_destino_unique_nombre(self):
        """Prueba que el nombre del destino sea único"""
        with self.assertRaises(Exception):
            Destino.objects.create(
                nombre='Quito',
                codigo='QTO',
                activo=True
            )


class SolicitudVueloModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
        self.destino = Destino.objects.create(
            nombre='Guayaquil',
            codigo='GYE',
            activo=True
        )
        self.solicitud = SolicitudVuelo.objects.create(
            usuario=self.user,
            destino=self.destino,
            fecha_viaje=date.today() + timedelta(days=5),
            estado='PENDIENTE'
        )

    def test_solicitud_creation(self):
        """Prueba la creación de una solicitud de vuelo"""
        self.assertEqual(self.solicitud.usuario, self.user)
        self.assertEqual(self.solicitud.destino, self.destino)
        self.assertEqual(self.solicitud.estado, 'PENDIENTE')

    def test_solicitud_str(self):
        """Prueba la representación en string de la solicitud"""
        expected = f"Solicitud #{self.solicitud.id} - testuser - Guayaquil - {self.solicitud.fecha_viaje}"
        self.assertEqual(str(self.solicitud), expected)

    def test_puede_enviar_notificacion_pendiente(self):
        """Prueba que no se puede enviar notificación si está pendiente"""
        self.solicitud.fecha_viaje = date.today() + timedelta(days=2)
        self.solicitud.save()
        self.assertFalse(self.solicitud.puede_enviar_notificacion())

    def test_puede_enviar_notificacion_reservada(self):
        """Prueba que se puede enviar notificación si está reservada y faltan 2 días"""
        self.solicitud.estado = 'RESERVADA'
        self.solicitud.fecha_viaje = date.today() + timedelta(days=2)
        self.solicitud.save()
        self.assertTrue(self.solicitud.puede_enviar_notificacion())

    def test_no_enviar_notificacion_si_ya_enviada(self):
        """Prueba que no se envía notificación si ya fue enviada"""
        self.solicitud.estado = 'RESERVADA'
        self.solicitud.fecha_viaje = date.today() + timedelta(days=2)
        self.solicitud.notificacion_enviada = True
        self.solicitud.save()
        self.assertFalse(self.solicitud.puede_enviar_notificacion())

    def test_no_enviar_notificacion_fecha_lejana(self):
        """Prueba que no se envía notificación si faltan más de 2 días"""
        self.solicitud.estado = 'RESERVADA'
        self.solicitud.fecha_viaje = date.today() + timedelta(days=5)
        self.solicitud.save()
        self.assertFalse(self.solicitud.puede_enviar_notificacion())
