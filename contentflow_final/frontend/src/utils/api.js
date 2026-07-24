import axios from 'axios';

// Create axios instance configured for HTTP-only cookies
const api = axios.create({
  baseURL: '/api',
  withCredentials: true // send HTTP-only cookies on every request
});

// Response interceptor for handling 401 unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If session expired, user will be handled by AuthContext
    return Promise.reject(error);
  }
);

export default api;
