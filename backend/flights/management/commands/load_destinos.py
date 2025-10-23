"""
Script para cargar datos iniciales de ciudades de Ecuador
"""
from django.core.management.base import BaseCommand
from flights.models import Destino


class Command(BaseCommand):
    help = 'Carga destinos iniciales de ciudades de Ecuador'

    def handle(self, *args, **kwargs):
        destinos = [
            {
                'nombre': 'Quito',
                'codigo': 'UIO',
                'descripcion': 'Capital del Ecuador, Patrimonio Cultural de la Humanidad',
                'activo': True
            },
            {
                'nombre': 'Guayaquil',
                'codigo': 'GYE',
                'descripcion': 'Ciudad más grande de Ecuador, principal puerto marítimo',
                'activo': True
            },
            {
                'nombre': 'Cuenca',
                'codigo': 'CUE',
                'descripcion': 'Ciudad patrimonial, conocida por su arquitectura colonial',
                'activo': True
            },
            {
                'nombre': 'Manta',
                'codigo': 'MEC',
                'descripcion': 'Puerto principal, ciudad costera del Pacífico',
                'activo': True
            },
            {
                'nombre': 'Loja',
                'codigo': 'LOH',
                'descripcion': 'Puerta del sur del Ecuador, capital musical',
                'activo': True
            },
            {
                'nombre': 'Esmeraldas',
                'codigo': 'ESM',
                'descripcion': 'Provincia Verde, ciudad costera del norte',
                'activo': True
            },
            {
                'nombre': 'Ambato',
                'codigo': 'ATF',
                'descripcion': 'Tierra de las flores y las frutas',
                'activo': True
            },
            {
                'nombre': 'Riobamba',
                'codigo': 'RIO',
                'descripcion': 'Sultana de los Andes',
                'activo': True
            },
            {
                'nombre': 'Machala',
                'codigo': 'MCH',
                'descripcion': 'Capital bananera del mundo',
                'activo': True
            },
            {
                'nombre': 'Ibarra',
                'codigo': 'IBB',
                'descripcion': 'Ciudad Blanca, conocida por su cultura',
                'activo': True
            },
            {
                'nombre': 'Galápagos',
                'codigo': 'GPS',
                'descripcion': 'Islas Galápagos, patrimonio natural de la humanidad',
                'activo': True
            },
        ]

        created_count = 0
        updated_count = 0

        for destino_data in destinos:
            destino, created = Destino.objects.get_or_create(
                codigo=destino_data['codigo'],
                defaults=destino_data
            )
            
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'✓ Creado: {destino.nombre} ({destino.codigo})')
                )
            else:
                # Actualizar si ya existe
                for key, value in destino_data.items():
                    setattr(destino, key, value)
                destino.save()
                updated_count += 1
                self.stdout.write(
                    self.style.WARNING(f'⟳ Actualizado: {destino.nombre} ({destino.codigo})')
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'\n✅ Proceso completado: {created_count} creados, {updated_count} actualizados'
            )
        )
