import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDestinos, createSolicitud } from '../api';
import { PlaneTakeoff, MapPin, Calendar, FileText, Loader2, AlertCircle } from 'lucide-react';

function SolicitudForm() {
  const navigate = useNavigate();
  const [destinos, setDestinos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    destino: '',
    fecha_viaje: '',
    notas: ''
  });

  useEffect(() => {
    const fetchDestinos = async () => {
      try {
        const response = await getDestinos();
        setDestinos(response.data.filter(d => d.activo));
      } catch (error) {
        console.error('Error cargando destinos:', error);
        setError('Error al cargar los destinos');
      } finally {
        setLoading(false);
      }
    };

    fetchDestinos();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await createSolicitud({
        destino: parseInt(formData.destino),
        fecha_viaje: formData.fecha_viaje,
        notas: formData.notas
      });

      alert('Solicitud creada exitosamente');
      navigate('/mis-solicitudes');
    } catch (error) {
      console.error('Error creando solicitud:', error);
      setError(error.response?.data?.message || 'Error al crear la solicitud');
    } finally {
      setSubmitting(false);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <div className="text-xl text-gray-600">Cargando destinos...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex items-center space-x-3 mb-6">
          <PlaneTakeoff className="w-8 h-8 text-blue-600" />
          <h2 className="text-3xl font-bold text-gray-900">Nueva Solicitud de Vuelo</h2>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex items-center space-x-2">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="destino" className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4" />
              <span>Destino *</span>
            </label>
            <select
              id="destino"
              name="destino"
              value={formData.destino}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Selecciona un destino</option>
              {destinos.map((destino) => (
                <option key={destino.id} value={destino.id}>
                  {destino.nombre} ({destino.codigo})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fecha_viaje" className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4" />
              <span>Fecha de Viaje *</span>
            </label>
            <input
              type="date"
              id="fecha_viaje"
              name="fecha_viaje"
              value={formData.fecha_viaje}
              onChange={handleChange}
              min={getMinDate()}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-sm text-gray-500 flex items-center space-x-1">
              <AlertCircle className="w-3 h-3" />
              <span>La fecha debe ser posterior a hoy</span>
            </p>
          </div>

          <div>
            <label htmlFor="notas" className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4" />
              <span>Notas adicionales</span>
            </label>
            <textarea
              id="notas"
              name="notas"
              value={formData.notas}
              onChange={handleChange}
              rows="4"
              placeholder="Ingresa cualquier nota o comentario adicional..."
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Enviando...</span>
                </>
              ) : (
                <>
                  <PlaneTakeoff className="w-5 h-5" />
                  <span>Enviar Solicitud</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SolicitudForm;
