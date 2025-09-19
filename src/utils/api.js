import axios from 'axios';

// Microservices base URLs
const AUTH_SERVICE_BASE_URL = 'http://localhost:8081'; // /api/auth, /api/users, etc.
const ROOMS_SERVICE_BASE_URL = 'http://localhost:8082'; // /api/salles, /api/blocs, /api/etages, etc.
const AFFECTATIONS_SERVICE_BASE_URL = 'http://localhost:8085'; // /api/affectations

// Factory to create a configured Axios instance with JWT + 401 handling
const createApiClient = (baseURL) => {
  const instance = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

// Export distinct API clients per microservice
export const authApi = createApiClient(AUTH_SERVICE_BASE_URL);
export const roomsApi = createApiClient(ROOMS_SERVICE_BASE_URL);
export const affectationsApi = createApiClient(AFFECTATIONS_SERVICE_BASE_URL);

// No default export on purpose to ensure explicit usage of the right microservice