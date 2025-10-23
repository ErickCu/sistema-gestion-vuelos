import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMisSolicitudes } from '../api';
import { ClipboardList, PlaneTakeoff, MapPin, Calendar, Eye, Loader2, Plus } from 'lucide-react';

function MisSolicitudes() {
  const navigate = useNavigate();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSolicitudes = async () => {
      try {
        const response = await getMisSolicitudes();
        setSolicitudes(response.data);
      } catch (error) {
        console.error('Error cargando solicitudes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSolicitudes();
  }, []);

  const getEstadoBadgeColor = (estado) => {
    switch (estado) {
      case 'PENDIENTE':
        return 'bg-yellow-100 text-yellow-800';
      case 'RESERVADA':
        return 'bg-green-100 text-green-800';
      case 'CANCELADA':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
        <div className="text-xl text-gray-600">Cargando solicitudes...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <ClipboardList className="w-8 h-8 text-blue-600" />
          <h2 className="text-3xl font-bold text-gray-900">Mis Solicitudes</h2>
        </div>
        <button
          onClick={() => navigate('/solicitar')}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Nueva Solicitud</span>
        </button>
      </div>

      {solicitudes.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <ClipboardList className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg mb-4">No tienes solicitudes aún</p>
          <button
            onClick={() => navigate('/solicitar')}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
          >
            <PlaneTakeoff className="w-5 h-5" />
            <span>Crear Primera Solicitud</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {solicitudes.map((solicitud) => (
            <div
              key={solicitud.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => navigate(`/solicitud/${solicitud.id}`)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {solicitud.destino_info.nombre}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoBadgeColor(solicitud.estado)}`}>
                      {solicitud.estado}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-gray-600">
                    <p className="flex items-center space-x-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span><strong>Fecha de viaje:</strong> {formatDate(solicitud.fecha_viaje)}</span>
                    </p>
                    
                    <p className="flex items-center space-x-2">
                      <MapPin className="w-5 h-5 text-green-600" />
                      <span><strong>Código:</strong> {solicitud.destino_info.codigo}</span>
                    </p>

                    {solicitud.fecha_reserva && (
                      <p className="flex items-center space-x-2">
                        <Calendar className="w-5 h-5 text-purple-600" />
                        <span><strong>Reservado:</strong> {formatDate(solicitud.fecha_reserva)}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <PlaneTakeoff className="w-10 h-10 text-blue-600" />
                </div>
              </div>

              {solicitud.notas && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    <strong>Notas:</strong> {solicitud.notas}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MisSolicitudes;
