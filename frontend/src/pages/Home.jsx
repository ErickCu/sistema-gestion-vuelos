import { Link } from 'react-router-dom';
import { PlaneTakeoff, ClipboardList, Clock, MapPin, User } from 'lucide-react';

function Home({ user }) {
  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Bienvenido al Sistema de Gestión de Vuelos
        </h1>
        <p className="text-lg text-gray-600 mb-6">
          Gestiona tus solicitudes de vuelo de manera fácil y rápida
        </p>
        
        {user && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-center space-x-3">
            <User className="w-6 h-6 text-blue-600" />
            <div>
              <p className="text-blue-900">
                Hola <strong>{user.first_name || user.username}</strong>
              </p>
              <p className="text-blue-700 text-sm mt-1">
                {user.is_staff ? 'Acceso de Operador/Administrador' : 'Usuario Estándar'}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Link
          to="/solicitar"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 rounded-full p-4">
              <PlaneTakeoff className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Nueva Solicitud</h3>
              <p className="text-gray-600">Solicita un nuevo vuelo</p>
            </div>
          </div>
        </Link>

        <Link
          to="/mis-solicitudes"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-green-100 rounded-full p-4">
              <ClipboardList className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Mis Solicitudes</h3>
              <p className="text-gray-600">Ver tus solicitudes</p>
            </div>
          </div>
        </Link>

        {user?.is_staff && (
          <>
            <Link
              to="/pendientes"
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center space-x-4">
                <div className="bg-yellow-100 rounded-full p-4">
                  <Clock className="w-8 h-8 text-yellow-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Solicitudes Pendientes</h3>
                  <p className="text-gray-600">Gestionar reservas</p>
                </div>
              </div>
            </Link>

            <Link
              to="/destinos"
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center space-x-4">
                <div className="bg-purple-100 rounded-full p-4">
                  <MapPin className="w-8 h-8 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Gestionar Destinos</h3>
                  <p className="text-gray-600">Administrar ciudades</p>
                </div>
              </div>
            </Link>
          </>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Información del Sistema</h2>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 text-gray-600">
            <PlaneTakeoff className="w-5 h-5 text-blue-600" />
            <p>Sistema de reservas de vuelos en tiempo real</p>
          </div>
          <div className="flex items-center space-x-3 text-gray-600">
            <Clock className="w-5 h-5 text-green-600" />
            <p>Notificaciones automáticas por correo electrónico</p>
          </div>
          <div className="flex items-center space-x-3 text-gray-600">
            <MapPin className="w-5 h-5 text-purple-600" />
            <p>Gestión de destinos en Ecuador</p>
          </div>
          <div className="flex items-center space-x-3 text-gray-600">
            <User className="w-5 h-5 text-yellow-600" />
            <p>Panel de administración para operadores</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
