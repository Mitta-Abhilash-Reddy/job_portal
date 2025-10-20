import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};




// Add these to your existing api.js file:



// Add these to your existing api.js file:

// User API
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (profileData) => api.put('/user/profile', profileData),
  getDashboard: () => api.get('/user/dashboard'),
};

// Applications API (complete version)
export const applicationsAPI = {
  apply: (applicationData) => api.post('/applications', applicationData),
  getMyApplications: () => api.get('/applications/my-applications'),
  getEmployerApplications: () => api.get('/applications/employer/applications'),
  updateStatus: (id, status) => api.put(`/applications/${id}/status`, { status }),
};

// Jobs API (complete version)
export const jobsAPI = {
  getAll: (params = {}) => api.get('/jobs', { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  create: (jobData) => api.post('/jobs', jobData),
  update: (id, jobData) => api.put(`/jobs/${id}`, jobData),
  delete: (id) => api.delete(`/jobs/${id}`),
  getEmployerJobs: () => api.get('/jobs/employer/jobs'), // If this endpoint exists
};

// Utils API
export const utilsAPI = {
  getCategories: () => api.get('/utils/categories'),
  getLocations: () => api.get('/utils/locations'),
  getStats: () => api.get('/utils/stats'),
};
export default api;