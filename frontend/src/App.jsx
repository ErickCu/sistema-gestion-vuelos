import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import SolicitudForm from './pages/SolicitudForm';
import SolicitudesPendientes from './pages/SolicitudesPendientes';
import MisSolicitudes from './pages/MisSolicitudes';
import DetalleSolicitud from './pages/DetalleSolicitud';
import GestionDestinos from './pages/GestionDestinos';
import { getCurrentUser } from './api';
import { PlaneTakeoff, Home as HomeIcon, FileText, ClipboardList, Clock, MapPin, User, Loader2, Shield } from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getCurrentUser();
        setUser(response.data);
      } catch (error) {
        console.error('Error obteniendo usuario:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <div className="text-xl text-gray-600">Cargando aplicación...</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-blue-600 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-8">
                <Link to="/" className="text-xl font-bold flex items-center space-x-2 hover:text-blue-100 transition-colors">
                  <PlaneTakeoff className="w-6 h-6" />
                  <span>Gestión de Vuelos</span>
                </Link>
                <div className="hidden md:flex space-x-2">
                  <Link to="/" className="hover:bg-blue-700 px-3 py-2 rounded-md flex items-center space-x-1 transition-colors">
                    <HomeIcon className="w-4 h-4" />
                    <span>Inicio</span>
                  </Link>
                  <Link to="/solicitar" className="hover:bg-blue-700 px-3 py-2 rounded-md flex items-center space-x-1 transition-colors">
                    <FileText className="w-4 h-4" />
                    <span>Nueva Solicitud</span>
                  </Link>
                  <Link to="/mis-solicitudes" className="hover:bg-blue-700 px-3 py-2 rounded-md flex items-center space-x-1 transition-colors">
                    <ClipboardList className="w-4 h-4" />
                    <span>Mis Solicitudes</span>
                  </Link>
                  {user?.is_staff && (
                    <>
                      <Link to="/pendientes" className="hover:bg-blue-700 px-3 py-2 rounded-md flex items-center space-x-1 transition-colors">
                        <Clock className="w-4 h-4" />
                        <span>Pendientes</span>
                      </Link>
                      <Link to="/destinos" className="hover:bg-blue-700 px-3 py-2 rounded-md flex items-center space-x-1 transition-colors">
                        <MapPin className="w-4 h-4" />
                        <span>Destinos</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
              {user && (
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">{user.username}</span>
                  {user.is_staff && (
                    <span className="ml-2 text-xs bg-blue-800 px-2 py-1 rounded flex items-center space-x-1">
                      <Shield className="w-3 h-3" />
                      <span>Admin</span>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/solicitar" element={<SolicitudForm />} />
            <Route path="/mis-solicitudes" element={<MisSolicitudes />} />
            <Route path="/pendientes" element={<SolicitudesPendientes />} />
            <Route path="/solicitud/:id" element={<DetalleSolicitud />} />
            <Route path="/destinos" element={<GestionDestinos />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
