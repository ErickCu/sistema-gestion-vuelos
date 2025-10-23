import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Interceptor para agregar token si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejo de errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Destinos
export const getDestinos = () => api.get('/destinos/');
export const getDestinoById = (id) => api.get(`/destinos/${id}/`);
export const createDestino = (data) => api.post('/destinos/', data);
export const updateDestino = (id, data) => api.put(`/destinos/${id}/`, data);
export const deleteDestino = (id) => api.delete(`/destinos/${id}/`);

// Solicitudes de Vuelo
export const getSolicitudes = () => api.get('/solicitudes/');
export const getSolicitudesPendientes = () => api.get('/solicitudes/pendientes/');
export const getMisSolicitudes = () => api.get('/solicitudes/mis_solicitudes/');
export const getSolicitudById = (id) => api.get(`/solicitudes/${id}/`);
export const createSolicitud = (data) => api.post('/solicitudes/', data);
export const updateSolicitud = (id, data) => api.put(`/solicitudes/${id}/`, data);
export const marcarReservada = (id, data) => api.post(`/solicitudes/${id}/marcar_reservada/`, data);

// Usuarios
export const getCurrentUser = () => api.get('/usuarios/me/');

export default api;
