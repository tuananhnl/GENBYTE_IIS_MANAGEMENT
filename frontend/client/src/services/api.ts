import axios from 'axios';
import { toast } from 'sonner';
import { LoginResponse } from '../types/auth';

const API_BASE_URL = '/api-proxy';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for cookies (refresh token)
});

// Request interceptor to add access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If error is 401 and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.log('Access token expired, attempting to refresh...');
      
      try {
        const response = await axios.post<any>(
          `${API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        
        const refreshData = response.data.data || response.data;
        const accessToken = refreshData?.accessToken;
        
        if (!accessToken) {
          console.error('Refresh failed: No access token in response', response.data);
          throw new Error('Refresh token failed: No access token returned');
        }

        console.log('Token refreshed successfully');
        localStorage.setItem('accessToken', accessToken);
        
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return api(originalRequest);
      } catch (refreshError: any) {
        console.error('Token refresh failed:', refreshError.response?.status, refreshError.message);
        // If refresh fails, logout
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        
        // Only redirect if not already on login page
        if (window.location.pathname !== '/login') {
          toast.error('Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.');
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
