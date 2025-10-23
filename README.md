# Como ejecutar el proyecto# Sistema de Gestion de Pedidos de Vuelo# Sistema de Gestión de Pedidos de Vuelo ✈️



## Requisitos



- Docker Desktop (Windows) instalado y en ejecucionSistema web completo para gestionar pedidos de vuelo desarrollado con Django 5 y React 19.Sistema web completo para gestionar pedidos de vuelo desarrollado con Django 5 y React 19.

- Python 3.11+ y Node.js 20+ (solo para ejecucion manual)



## Opcion A: Usando Docker (recomendado)

## Caracteristicas## 🚀 Características

### 1. Clonar el repositorio



```powershell

git clone <URL_DEL_REPOSITORIO>- Formulario de solicitud de vuelos con usuario, destino y fecha- **Formulario de solicitud de vuelos**: Los usuarios pueden solicitar vuelos especificando destino y fecha

cd prueba

```- Lista de solicitudes pendientes para operadores- **Gestión de solicitudes pendientes**: Los operadores pueden ver y aprobar solicitudes



### 2. Levantar los contenedores- Notificaciones automaticas por email 2 dias antes del vuelo usando Celery- **Notificaciones automáticas**: Sistema de notificaciones por correo 2 días antes del vuelo usando Celery



```powershell- Cache con Redis para optimizacion de consultas- **Caché con Redis**: Optimización de consultas de destinos

docker-compose up --build -d

```- Panel de administracion para gestionar destinos (ciudades de Ecuador)- **Panel de administración**: Gestión completa de destinos (ciudades de Ecuador)



### 3. Aplicar migraciones y cargar datos- API REST con Django REST Framework- **API REST**: Backend robusto con Django REST Framework



```powershell- Pruebas automaticas (tests unitarios)- **Pruebas automáticas**: Tests unitarios para modelos, serializers y vistas

docker-compose exec backend python manage.py migrate

docker-compose exec backend python manage.py createsuperuser- Contenedorizacion completa con Docker- **Contenedorización**: Despliegue completo con Docker

docker-compose exec backend python manage.py load_destinos

```



### 4. Acceder a la aplicacion## Stack Tecnologico## 🛠️ Stack Tecnológico



- Frontend: http://localhost

- API: http://localhost:8000/api

- Admin: http://localhost:8000/admin### Backend### Backend



### Comandos utiles- Django 5.0- Django 5.0



```powershell- Django REST Framework 3.14- Django REST Framework 3.14

# Ver logs

docker-compose logs -f- PostgreSQL 15- PostgreSQL 15



# Detener contenedores- Redis 7- Redis 7

docker-compose down

- Celery 5.3- Celery 5.3

# Ejecutar tests

docker-compose exec backend python manage.py test flights- Python 3.11- Python 3.11

```



## Opcion B: Ejecucion manual (sin Docker)

### Frontend### Frontend

### Backend

- React 19- React 19

```powershell

cd backend- Vite 5- Vite 5

python -m venv venv

venv\Scripts\activate- TailwindCSS 3- TailwindCSS 3

pip install -r requirements.txt

python manage.py migrate- Axios- Axios

python manage.py createsuperuser

python manage.py load_destinos- React Router DOM 6- React Router DOM 6

python manage.py runserver

```



### Celery (en terminales separadas)from django.contrib.auth.models import User



```powershelldocker-compose exec backend python manage.py createsuperuser# Crear destinos de Ecuador

celery -A config worker --loglevel=info

celery -A config beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseSchedulerdocker-compose exec backend python manage.py load_destinos    {'nombre': 'Guayaquil', 'codigo': 'GYE', 'descripcion': 'Ciudad más grande de Ecuador'},

```

#### 4. Acceder a la aplicacion    {'nombre': 'Loja', 'codigo': 'LOH', 'descripcion': 'Puerta del sur'},

### Frontend

- **API:** http://localhost:8000/api

```powershell   - Hacer clic en "Marcar como Reservada"

cd frontend

npm install1. Acceder a http://localhost│   │   ├── main.jsx         # Punto de entrada

npm run dev

```2. Ir a "Solicitudes Pendientes"│   │   └── index.css        # Estilos globales

### Destinos- `POST /api/solicitudes/{id}/marcar_reservada/` - Marcar como reservada (solo staff)

### Variables de entorno

```

Para Docker, en `frontend/.env`:

```GET    /api/destinos/          - Listar destinos (con cache)### Usuarios

VITE_API_URL=/api

```POST   /api/destinos/          - Crear destino- `GET /api/usuarios/me/` - Obtener usuario actual



Para desarrollo local, en `frontend/.env`:GET    /api/destinos/{id}/     - Obtener destino

```

VITE_API_URL=http://localhost:8000/apiPUT    /api/destinos/{id}/     - Actualizar destino## 🎯 Funcionalidades Implementadas

```

DELETE /api/destinos/{id}/     - Eliminar destino

```### Requerimientos Funcionales ✅

- ✅ Formulario de solicitud de vuelos con usuario, destino y fecha

### Solicitudes de Vuelo- ✅ Lista de solicitudes pendientes para operadores

```- ✅ Detalle completo de cada solicitud

GET  /api/solicitudes/                      - Listar solicitudes- ✅ Marcar solicitudes como reservadas

POST /api/solicitudes/                      - Crear solicitud- ✅ Notificaciones automáticas por email (Celery) 2 días antes del vuelo

GET  /api/solicitudes/{id}/                 - Obtener detalle- ✅ Panel de administración para gestionar destinos

GET  /api/solicitudes/pendientes/           - Listar pendientes (solo staff)- ✅ Caché externo con Redis para lista de destinos

GET  /api/solicitudes/mis_solicitudes/      - Solicitudes del usuario actual

POST /api/solicitudes/{id}/marcar_reservada/ - Marcar como reservada (solo staff)### Requerimientos No Funcionales ✅

```- ✅ Persistencia en PostgreSQL

- ✅ Pruebas automáticas (tests unitarios)

### Ejemplos de uso- ✅ Código fuente en GitHub

- ✅ Buenas prácticas de programación

#### Listar destinos

```bash- 

curl http://localhost:8000/api/destinos/-  Uso de contenedores Docker

```

## 🤖 Uso de IA en el Desarrollo

#### Crear solicitud

Este proyecto fue desarrollado con el apoyo de GitHub Copilot, que ayudó en:

```bash

curl -X POST http://localhost:8000/api/solicitudes/ \1. **Generación de código boilerplate**: Configuración inicial de Django y React

  -H "Content-Type: application/json" \2. **Implementación de patrones**: ViewSets de DRF, hooks de React

  -d '{3. **Documentación**: Docstrings y comentarios explicativos

    # Ejecutar el proyecto

    Instrucciones mínimas para levantar la aplicación. Docker es el método recomendado.

    ## Requisitos

    - Docker Desktop (Windows) instalado y en ejecución
    - (opcional) Python 3.11+, Node.js 20+

    ## Opción A — Usando Docker (recomendado)

    1. Clonar el repositorio y situarse en la carpeta del proyecto:

    ```powershell
    git clone <URL_DEL_REPOSITORIO>
    cd "c:\Users\ACER\Desktop\fotos y recursos\prueba"
    ```

    2. Levantar los contenedores (modo demonio):

    ```powershell
    docker-compose up --build -d
    ```

    3. Aplicar migraciones y preparar datos (en otra terminal):

    ```powershell
    docker-compose exec backend python manage.py migrate
    docker-compose exec backend python manage.py createsuperuser
    docker-compose exec backend python manage.py load_destinos
    ```

    4. Acceder:

    - Frontend: http://localhost
    - API Django: http://localhost:8000/api
    - Admin Django: http://localhost:8000/admin

    Comandos útiles:

    ```powershell
    docker-compose logs -f
    docker-compose logs -f backend
    docker-compose down
    docker-compose down -v
    docker-compose exec backend python manage.py test flights
    ```

    ## Opción B — Ejecución manual (sin Docker)

    Backend mínimo:

    ```powershell
    cd backend
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py load_destinos
    python manage.py runserver
    ```

    Celery (en terminales separadas):

    ```powershell
    celery -A config worker --loglevel=info
    celery -A config beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseScheduler
    ```

    Frontend mínimo:

    ```powershell
    cd frontend
    npm install
    npm run dev
    ```

    Si el frontend usa Nginx en Docker, en `frontend/.env` usar:

    VITE_API_URL=/api

    Para desarrollo local:

    VITE_API_URL=http://localhost:8000/api

    ---

    Este README solo contiene los pasos mínimos para ejecutar el proyecto.

