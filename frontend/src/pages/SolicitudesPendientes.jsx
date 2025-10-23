import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSolicitudesPendientes, marcarReservada } from '../api';
import { Clock, PlaneTakeoff, MapPin, Calendar, User, Eye, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

function SolicitudesPendientes() {
  const navigate = useNavigate();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(null);

  const fetchSolicitudes = async () => {
    try {
      const response = await getSolicitudesPendientes();
      setSolicitudes(response.data);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
      if (error.response?.status === 403) {
        alert('No tienes permisos para ver esta página');
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const handleMarcarReservada = async (solicitudId) => {
    if (!confirm('¿Estás seguro de marcar esta solicitud como reservada?')) {
      return;
    }

    setProcesando(solicitudId);
    try {
      await marcarReservada(solicitudId, {});
      alert('Solicitud marcada como reservada exitosamente');
      fetchSolicitudes();
    } catch (error) {
      console.error('Error marcando como reservada:', error);
      alert(error.response?.data?.error || 'Error al marcar como reservada');
    } finally {
      setProcesando(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-EC', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <div className="text-xl text-gray-600">Cargando solicitudes pendientes...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Clock className="w-8 h-8 text-yellow-600" />
          <h2 className="text-3xl font-bold text-gray-900">Solicitudes Pendientes</h2>
        </div>
        <div className="flex items-center space-x-2 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full">
          <AlertCircle className="w-5 h-5" />
          <span className="font-medium">{solicitudes.length} pendiente(s)</span>
        </div>
      </div>

      {solicitudes.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No hay solicitudes pendientes</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {solicitudes.map((solicitud) => (
            <div
              key={solicitud.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {solicitud.destino_info.nombre}
                    </h3>
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                      PENDIENTE
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-gray-600 mb-4">
                    <p className="flex items-center space-x-2">
                      <User className="w-5 h-5 text-blue-600" />
                      <span><strong>Usuario:</strong> {solicitud.usuario_info.username} ({solicitud.usuario_info.email})</span>
                    </p>
                    
                    <p className="flex items-center space-x-2">
                      <Calendar className="w-5 h-5 text-purple-600" />
                      <span><strong>Fecha de viaje:</strong> {formatDate(solicitud.fecha_viaje)}</span>
                    </p>
                    
                    <p className="flex items-center space-x-2">
                      <Clock className="w-5 h-5 text-orange-600" />
                      <span><strong>Solicitado:</strong> {formatDate(solicitud.fecha_creacion)}</span>
                    </p>
                  </div>

                  {solicitud.notas && (
                    <div className="bg-gray-50 rounded p-3 mb-4 flex items-start space-x-2">
                      <MapPin className="w-5 h-5 text-gray-600 mt-0.5" />
                      <p className="text-sm text-gray-700">
                        <strong>Notas:</strong> {solicitud.notas}
                      </p>
                    </div>
                  )}

                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleMarcarReservada(solicitud.id)}
                      disabled={procesando === solicitud.id}
                      className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                      {procesando === solicitud.id ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Procesando...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5" />
                          <span>Marcar como Reservada</span>
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => navigate(`/solicitud/${solicitud.id}`)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    >
                      <Eye className="w-5 h-5" />
                      <span>Ver Detalle</span>
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <PlaneTakeoff className="w-12 h-12 text-blue-600 mb-2" />
                  <p className="text-xs text-gray-500">ID: #{solicitud.id}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SolicitudesPendientes;
