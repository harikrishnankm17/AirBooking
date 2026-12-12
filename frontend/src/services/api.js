import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach access token to authenticated requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Authentication APIs
export const authAPI = {
  register: (data) => api.post('auth/register/', data),
  login: (data) => api.post('auth/login/', data),
  refresh: (refresh) => api.post('auth/token/refresh/', { refresh }),
  getCurrentUser: () => api.get('auth/me/'),
}

// Flight APIs
export const flightAPI = {
  search: (params) => api.get('flights/search/', { params }),

  getDetails: (id) => api.get(`flights/${id}/`),

  // Fetch live flight information from AirLabs
  getLiveStatus: (flight_number) =>
    api.get('flights/live-status/', {
      params: { flight_number },
    }),
}

// Customer Booking APIs
export const bookingAPI = {
  getAll: () => api.get('bookings/'),
  getDetails: (id) => api.get(`bookings/${id}/`),
  create: (data) => api.post('bookings/', data),
  cancel: (id) => api.post(`bookings/${id}/cancel/`),
}

// Admin APIs
export const adminAPI = {
  // User management
  getPendingUsers: () => api.get('admin/users/pending/'),

  approveUser: (id, action) =>
    api.post(`admin/users/${id}/approve/`, { action }),

  // Flight management
  getFlights: () => api.get('admin/flights/'),

  createFlight: (data) =>
    api.post('admin/flights/create/', data),

  updateFlight: (id, data) =>
    api.put(`admin/flights/${id}/`, data),

  updateFlightStatus: (id, flight_status) =>
    api.put(`admin/flights/${id}/status/`, { flight_status }),

  // Admin booking management
  getBookings: (params = {}) =>
    api.get('admin/bookings/', { params }),
}

export default api
