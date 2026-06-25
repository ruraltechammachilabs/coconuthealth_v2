import axios from 'axios';

// Create configured Axios instance
export const api = axios.create({
  baseURL: 'https://originalsapling.ruraltech.co.in',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach JWT bearer access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Optional: Add response interceptor to handle global unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If backend returns 401 Unauthorized, we can handle redirect to login
    if (error.response && error.response.status === 401) {
      // Clear local auth indication and redirect if needed
      window.dispatchEvent(new CustomEvent('auth-unauthorized'));
    }
    return Promise.reject(error);
  }
);
