#!/bin/bash

echo "🚀 Iniciando proyecto Flight Management System..."

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado. Por favor instala Docker Desktop."
    exit 1
fi

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cp .env.example .env
    echo "⚠️  Por favor, configura tus credenciales de email en .env"
fi

# Construir y ejecutar contenedores
echo "🐳 Construyendo contenedores..."
docker-compose up --build -d

# Esperar a que PostgreSQL esté listo
echo "⏳ Esperando a que la base de datos esté lista..."
sleep 10

# Ejecutar migraciones
echo "📦 Ejecutando migraciones..."
docker-compose exec -T backend python manage.py migrate

# Crear superusuario (si no existe)
echo "👤 ¿Deseas crear un superusuario? (s/n)"
read -r response
if [[ "$response" =~ ^([sS][iI]|[sS])$ ]]; then
    docker-compose exec backend python manage.py createsuperuser
fi

# Cargar datos de ejemplo
echo "📊 ¿Deseas cargar datos de ejemplo (destinos de Ecuador)? (s/n)"
read -r response
if [[ "$response" =~ ^([sS][iI]|[sS])$ ]]; then
    docker-compose exec -T backend python manage.py shell << EOF
from flights.models import Destino

destinos = [
    {'nombre': 'Quito', 'codigo': 'UIO', 'descripcion': 'Capital del Ecuador', 'activo': True},
    {'nombre': 'Guayaquil', 'codigo': 'GYE', 'descripcion': 'Ciudad más grande de Ecuador', 'activo': True},
    {'nombre': 'Cuenca', 'codigo': 'CUE', 'descripcion': 'Ciudad patrimonial', 'activo': True},
    {'nombre': 'Manta', 'codigo': 'MEC', 'descripcion': 'Puerto principal', 'activo': True},
    {'nombre': 'Loja', 'codigo': 'LOH', 'descripcion': 'Puerta del sur', 'activo': True},
    {'nombre': 'Esmeraldas', 'codigo': 'ESM', 'descripcion': 'Ciudad costera', 'activo': True},
    {'nombre': 'Ambato', 'codigo': 'ATF', 'descripcion': 'Tierra de flores y frutas', 'activo': True},
    {'nombre': 'Riobamba', 'codigo': 'RIO', 'descripcion': 'Sultana de los Andes', 'activo': True},
]

for dest in destinos:
    Destino.objects.get_or_create(
        codigo=dest['codigo'],
        defaults=dest
    )

print("✅ Destinos creados exitosamente!")
EOF
fi

echo ""
echo "✅ ¡Proyecto iniciado correctamente!"
echo ""
echo "🌐 Accede a la aplicación en:"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:8000/api"
echo "   Admin Django: http://localhost:8000/admin"
echo ""
echo "📝 Para ver los logs:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 Para detener el proyecto:"
echo "   docker-compose down"
