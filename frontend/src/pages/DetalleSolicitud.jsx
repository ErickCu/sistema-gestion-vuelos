import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSolicitudById } from '../api';
import { PlaneTakeoff, MapPin, Calendar, User, Clock, FileText, CheckCircle, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

function DetalleSolicitud() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [solicitud, setSolicitud] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSolicitud = async () => {
      try {
        const response = await getSolicitudById(id);
        setSolicitud(response.data);
      } catch (error) {
        console.error('Error cargando solicitud:', error);
        alert('Error al cargar la solicitud');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchSolicitud();
  }, [id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-EC', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <div className="text-xl text-gray-600">Cargando detalle...</div>
      </div>
    );
  }

  if (!solicitud) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <p className="text-xl text-gray-600">Solicitud no encontrada</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-blue-600 hover:text-blue-800 flex items-center space-x-2 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Volver</span>
      </button>

      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <PlaneTakeoff className="w-8 h-8 text-blue-600" />
              <h2 className="text-3xl font-bold text-gray-900">
                Detalle de Solicitud #{solicitud.id}
              </h2>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${getEstadoBadgeColor(solicitud.estado)}`}>
              {solicitud.estado}
            </span>
          </div>
          <PlaneTakeoff className="w-16 h-16 text-blue-600" />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="border-b pb-4">
              <div className="flex items-center space-x-2 mb-3">
                <PlaneTakeoff className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">Información del Vuelo</h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-5 h-5 text-green-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Destino</p>
                    <p className="text-lg font-medium text-gray-900">
                      {solicitud.destino_info.nombre} ({solicitud.destino_info.codigo})
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-2">
                  <Calendar className="w-5 h-5 text-purple-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Fecha de Viaje</p>
                    <p className="text-lg font-medium text-gray-900">
                      {new Date(solicitud.fecha_viaje).toLocaleDateString('es-EC', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-b pb-4">
              <div className="flex items-center space-x-2 mb-3">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">Usuario Solicitante</h3>
              </div>
              
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Nombre de usuario</p>
                  <p className="text-lg font-medium text-gray-900">{solicitud.usuario_info.username}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Correo electrónico</p>
                  <p className="text-lg font-medium text-gray-900">{solicitud.usuario_info.email}</p>
                </div>
                
                {solicitud.usuario_info.first_name && (
                  <div>
                    <p className="text-sm text-gray-600">Nombre completo</p>
                    <p className="text-lg font-medium text-gray-900">
                      {solicitud.usuario_info.first_name} {solicitud.usuario_info.last_name}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-b pb-4">
              <div className="flex items-center space-x-2 mb-3">
                <Clock className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">Información de Gestión</h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-2">
                  <Calendar className="w-5 h-5 text-blue-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Fecha de Solicitud</p>
                    <p className="text-lg font-medium text-gray-900">{formatDate(solicitud.fecha_creacion)}</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-2">
                  <Clock className="w-5 h-5 text-orange-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Última Actualización</p>
                    <p className="text-lg font-medium text-gray-900">{formatDate(solicitud.fecha_actualizacion)}</p>
                  </div>
                </div>

                {solicitud.fecha_reserva && (
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Fecha de Reserva</p>
                      <p className="text-lg font-medium text-gray-900">{formatDate(solicitud.fecha_reserva)}</p>
                    </div>
                  </div>
                )}

                {solicitud.operador_info && (
                  <div className="flex items-start space-x-2">
                    <User className="w-5 h-5 text-purple-600 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Operador que gestionó</p>
                      <p className="text-lg font-medium text-gray-900">{solicitud.operador_info.username}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  {solicitud.notificacion_enviada ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-gray-400" />
                  )}
                  <div>
                    <p className="text-sm text-gray-600">Notificación enviada</p>
                    <p className="text-lg font-medium text-gray-900">
                      {solicitud.notificacion_enviada ? 'Sí' : 'No'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {solicitud.notas && (
          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center space-x-2 mb-3">
              <FileText className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Notas</h3>
            </div>
            <div className="bg-gray-50 rounded p-4">
              <p className="text-gray-700 whitespace-pre-wrap">{solicitud.notas}</p>
            </div>
          </div>
        )}

        {solicitud.destino_info.descripcion && (
          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center space-x-2 mb-3">
              <MapPin className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Sobre el Destino</h3>
            </div>
            <div className="bg-blue-50 rounded p-4">
              <p className="text-gray-700">{solicitud.destino_info.descripcion}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DetalleSolicitud;
