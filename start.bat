@echo off
echo 🚀 Iniciando proyecto Flight Management System...
echo.

REM Verificar Docker
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker no está instalado. Por favor instala Docker Desktop.
    pause
    exit /b 1
)

REM Crear archivo .env si no existe
if not exist .env (
    echo 📝 Creando archivo .env...
    copy .env.example .env
    echo ⚠️  Por favor, configura tus credenciales de email en .env
    echo.
)

REM Construir y ejecutar contenedores
echo 🐳 Construyendo contenedores...
docker-compose up --build -d

REM Esperar a que PostgreSQL esté listo
echo ⏳ Esperando a que la base de datos esté lista...
timeout /t 15 /nobreak >nul

REM Ejecutar migraciones
echo 📦 Ejecutando migraciones...
docker-compose exec -T backend python manage.py migrate

REM Crear superusuario
echo.
echo 👤 ¿Deseas crear un superusuario? (S/N)
set /p response=
if /i "%response%"=="S" (
    docker-compose exec backend python manage.py createsuperuser
)

REM Cargar datos de ejemplo
echo.
echo 📊 ¿Deseas cargar datos de ejemplo (destinos de Ecuador)? (S/N)
set /p response=
if /i "%response%"=="S" (
    docker-compose exec backend python manage.py shell -c "from flights.models import Destino; destinos = [{'nombre': 'Quito', 'codigo': 'UIO', 'descripcion': 'Capital del Ecuador', 'activo': True}, {'nombre': 'Guayaquil', 'codigo': 'GYE', 'descripcion': 'Ciudad más grande de Ecuador', 'activo': True}, {'nombre': 'Cuenca', 'codigo': 'CUE', 'descripcion': 'Ciudad patrimonial', 'activo': True}, {'nombre': 'Manta', 'codigo': 'MEC', 'descripcion': 'Puerto principal', 'activo': True}, {'nombre': 'Loja', 'codigo': 'LOH', 'descripcion': 'Puerta del sur', 'activo': True}, {'nombre': 'Esmeraldas', 'codigo': 'ESM', 'descripcion': 'Ciudad costera', 'activo': True}]; [Destino.objects.get_or_create(codigo=d['codigo'], defaults=d) for d in destinos]; print('✅ Destinos creados!')"
)

echo.
echo ✅ ¡Proyecto iniciado correctamente!
echo.
echo 🌐 Accede a la aplicación en:
echo    Frontend: http://localhost
echo    Backend API: http://localhost:8000/api
echo    Admin Django: http://localhost:8000/admin
echo.
echo 📝 Para ver los logs:
echo    docker-compose logs -f
echo.
echo 🛑 Para detener el proyecto:
echo    docker-compose down
echo.
pause
