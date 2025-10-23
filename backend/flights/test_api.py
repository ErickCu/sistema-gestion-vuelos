from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from django.contrib.auth.models import User
from django.urls import reverse
from datetime import date, timedelta
from .models import Destino, SolicitudVuelo


class DestinoAPITestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
        self.staff_user = User.objects.create_user(
            username='staffuser',
            email='staff@example.com',
            password='testpass123',
            is_staff=True
        )
        self.destino = Destino.objects.create(
            nombre='Quito',
            codigo='UIO',
            descripcion='Capital del Ecuador',
            activo=True
        )

    def test_list_destinos(self):
        """Test listar destinos sin autenticación"""
        response = self.client.get('/api/destinos/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_destino_requires_auth(self):
        """Test que crear destino requiere autenticación"""
        data = {
            'nombre': 'Guayaquil',
            'codigo': 'GYE',
            'activo': True
        }
        response = self.client.post('/api/destinos/', data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_destino_authenticated(self):
        """Test crear destino autenticado"""
        self.client.force_authenticate(user=self.staff_user)
        data = {
            'nombre': 'Cuenca',
            'codigo': 'CUE',
            'descripcion': 'Ciudad patrimonial',
            'activo': True
        }
        response = self.client.post('/api/destinos/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class SolicitudVueloAPITestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
        self.staff_user = User.objects.create_user(
            username='staffuser',
            email='staff@example.com',
            password='testpass123',
            is_staff=True
        )
        self.destino = Destino.objects.create(
            nombre='Quito',
            codigo='UIO',
            activo=True
        )

    def test_create_solicitud_requires_auth(self):
        """Test que crear solicitud requiere autenticación"""
        data = {
            'destino': self.destino.id,
            'fecha_viaje': (date.today() + timedelta(days=5)).isoformat()
        }
        response = self.client.post('/api/solicitudes/', data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_solicitud_authenticated(self):
        """Test crear solicitud autenticado"""
        self.client.force_authenticate(user=self.user)
        data = {
            'destino': self.destino.id,
            'fecha_viaje': (date.today() + timedelta(days=5)).isoformat(),
            'notas': 'Test de solicitud'
        }
        response = self.client.post('/api/solicitudes/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['usuario'], self.user.id)

    def test_create_solicitud_fecha_pasada_falla(self):
        """Test que no se puede crear solicitud con fecha pasada"""
        self.client.force_authenticate(user=self.user)
        data = {
            'destino': self.destino.id,
            'fecha_viaje': (date.today() - timedelta(days=1)).isoformat()
        }
        response = self.client.post('/api/solicitudes/', data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_marcar_reservada_requires_staff(self):
        """Test que marcar como reservada requiere permisos de staff"""
        solicitud = SolicitudVuelo.objects.create(
            usuario=self.user,
            destino=self.destino,
            fecha_viaje=date.today() + timedelta(days=5),
            estado='PENDIENTE'
        )
        self.client.force_authenticate(user=self.user)
        response = self.client.post(f'/api/solicitudes/{solicitud.id}/marcar_reservada/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_marcar_reservada_staff_success(self):
        """Test que staff puede marcar solicitud como reservada"""
        solicitud = SolicitudVuelo.objects.create(
            usuario=self.user,
            destino=self.destino,
            fecha_viaje=date.today() + timedelta(days=5),
            estado='PENDIENTE'
        )
        self.client.force_authenticate(user=self.staff_user)
        response = self.client.post(f'/api/solicitudes/{solicitud.id}/marcar_reservada/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        solicitud.refresh_from_db()
        self.assertEqual(solicitud.estado, 'RESERVADA')
        self.assertEqual(solicitud.operador_reserva, self.staff_user)

    def test_mis_solicitudes(self):
        """Test obtener solo las solicitudes del usuario autenticado"""
        # Crear solicitud para el usuario
        SolicitudVuelo.objects.create(
            usuario=self.user,
            destino=self.destino,
            fecha_viaje=date.today() + timedelta(days=5)
        )
        
        # Crear otro usuario y su solicitud
        otro_usuario = User.objects.create_user(
            username='otro',
            email='otro@example.com',
            password='pass123'
        )
        SolicitudVuelo.objects.create(
            usuario=otro_usuario,
            destino=self.destino,
            fecha_viaje=date.today() + timedelta(days=5)
        )
        
        self.client.force_authenticate(user=self.user)
        response = self.client.get('/api/solicitudes/mis_solicitudes/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['usuario'], self.user.id)
