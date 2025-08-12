import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { ApiResponse, ApiError, PaginatedResponse } from '../types';

// Configuration de base pour axios
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://web-production-31bc.up.railway.app/api'  // Backend Railway
  : 'http://localhost:8000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Intercepteur pour ajouter le token d'authentification
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Intercepteur pour gérer les erreurs
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expiré ou invalide, essayer de le renouveler
          const refreshToken = localStorage.getItem('refresh');
          if (refreshToken) {
            try {
              const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
                refresh: refreshToken
              });
              
              if (refreshResponse.data.access) {
                localStorage.setItem('token', refreshResponse.data.access);
                // Retry the original request
                const originalRequest = error.config;
                if (originalRequest) {
                  originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.access}`;
                  return this.api.request(originalRequest);
                }
              }
            } catch (refreshError) {
              // Refresh failed, redirect to login
              console.log('Refresh token failed, redirecting to login');
            }
          }
          
          // Token expiré ou invalide, rediriger vers login
          localStorage.removeItem('token');
          localStorage.removeItem('refresh');
          localStorage.removeItem('user');
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('isAdminLoggedIn');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Méthodes génériques
  async get<T>(url: string, params?: any): Promise<T> {
    try {
      const response = await this.api.get<T>(url, { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post<T>(url: string, data?: any): Promise<T> {
    try {
      console.log('DEBUG: apiService.post called with:', { url, data });
      const response = await this.api.post<T>(url, data);
      console.log('DEBUG: apiService.post response:', response);
      return response.data;
    } catch (error) {
      console.log('DEBUG: apiService.post error:', error);
      throw this.handleError(error);
    }
  }

  async put<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await this.api.put<T>(url, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async patch<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await this.api.patch<T>(url, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete<T>(url: string): Promise<T> {
    try {
      const response = await this.api.delete<T>(url);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): ApiError {
    if (error.response) {
      const data: any = error.response.data || {};
      const errorsObj = data?.errors || (typeof data === 'object' ? data : undefined);
      let message = data?.message;
      if (!message && errorsObj && typeof errorsObj === 'object') {
        // Essayer d'extraire un premier message utile depuis les erreurs
        const firstKey = Object.keys(errorsObj)[0];
        const firstVal = firstKey ? errorsObj[firstKey] : undefined;
        if (Array.isArray(firstVal) && firstVal.length > 0) {
          message = firstVal[0];
        } else if (typeof firstVal === 'string') {
          message = firstVal;
        }
      }
      if (!message) {
        message = 'Une erreur est survenue';
      }
      return {
        message,
        errors: errorsObj,
        status: error.response.status,
      };
    } else if (error.request) {
      return {
        message: 'Impossible de se connecter au serveur',
        status: 0,
      };
    } else {
      return {
        message: error.message || 'Une erreur inattendue est survenue',
        status: 0,
      };
    }
  }

  // Authentication
  async login(phone: string, password: string) {
    return this.post('/auth/login/', { phone, password });
  }

  async register(userData: any) {
    return this.post('/auth/register/', userData);
  }

  async requestPasswordReset(phone: string) {
    return this.post('/auth/password-reset/', { phone });
  }

  async verifyPasswordReset(phone: string, token: string) {
    return this.post('/auth/password-reset/verify/', { phone, token });
  }

  async confirmPasswordReset(phone: string, token: string, newPassword: string) {
    return this.post('/auth/password-reset/confirm/', { 
      phone, 
      token, 
      new_password: newPassword 
    });
  }

  async refreshToken(refresh: string) {
    return this.post('/auth/refresh/', { refresh });
  }

  async logout() {
    return this.post<ApiResponse<any>>('/auth/logout/');
  }

  async getProfile() {
    return this.get<ApiResponse<any>>('/auth/profile/');
  }

  async updateProfile(userData: any) {
    return this.patch<ApiResponse<any>>('/auth/profile/', userData);
  }

  // Méthodes pour les hôtels
  async getHotels(params?: any) {
    return this.get<PaginatedResponse<any>>('/hotels/', params);
  }

  async getHotel(id: number) {
    return this.get<ApiResponse<any>>(`/hotels/${id}/`);
  }

  async createHotel(hotelData: any) {
    console.log('DEBUG: apiService.createHotel called with:', hotelData);
    const token = localStorage.getItem('token');
    console.log('DEBUG: Token from localStorage:', token ? 'Present' : 'Missing');
    return this.post<ApiResponse<any>>('/hotels/', hotelData);
  }

  async updateHotel(id: number, hotelData: any) {
    return this.put<ApiResponse<any>>(`/hotels/${id}/`, hotelData);
  }

  async deleteHotel(id: number) {
    return this.delete<ApiResponse<any>>(`/hotels/${id}/`);
  }

  async getHotelReviews(hotelId: number, params?: any) {
    return this.get<PaginatedResponse<any>>(`/hotels/${hotelId}/reviews/`, params);
  }

  async createHotelReview(hotelId: number, reviewData: any) {
    return this.post<ApiResponse<any>>(`/hotels/${hotelId}/reviews/`, reviewData);
  }

  // Méthodes pour les appartements
  async getApartments(params?: any) {
    return this.get<PaginatedResponse<any>>('/apartments/', params);
  }

  async getApartment(id: number) {
    return this.get<ApiResponse<any>>(`/apartments/${id}/`);
  }

  async createApartment(apartmentData: any) {
    return this.post<ApiResponse<any>>('/apartments/', apartmentData);
  }

  async updateApartment(id: number, apartmentData: any) {
    return this.put<ApiResponse<any>>(`/apartments/${id}/`, apartmentData);
  }

  async deleteApartment(id: number) {
    return this.delete<ApiResponse<any>>(`/apartments/${id}/`);
  }

  async getApartmentReviews(apartmentId: number, params?: any) {
    return this.get<PaginatedResponse<any>>(`/apartments/${apartmentId}/reviews/`, params);
  }

  async createApartmentReview(apartmentId: number, reviewData: any) {
    return this.post<ApiResponse<any>>(`/apartments/${apartmentId}/reviews/`, reviewData);
  }

  async getApartmentAvailability(apartmentId: number, params?: any) {
    return this.get<PaginatedResponse<any>>(`/apartments/${apartmentId}/availability/`, params);
  }

  // Méthodes pour les réservations
  async getReservations(params?: any) {
    return this.get<PaginatedResponse<any>>('/reservations/', params);
  }

  async getReservation(id: number) {
    return this.get<ApiResponse<any>>(`/reservations/${id}/`);
  }

  async createHotelReservation(reservationData: any) {
    return this.post<ApiResponse<any>>('/reservations/hotel/', reservationData);
  }

  async createApartmentReservation(reservationData: any) {
    return this.post<ApiResponse<any>>('/reservations/apartment/', reservationData);
  }

  async updateReservation(id: number, reservationData: any) {
    return this.patch<ApiResponse<any>>(`/reservations/${id}/`, reservationData);
  }

  async cancelReservation(id: number, reason?: string) {
    return this.post<ApiResponse<any>>(`/reservations/${id}/cancel/`, { reason });
  }

  // Méthodes pour les paiements
  async getPayments(params?: any) {
    return this.get<PaginatedResponse<any>>('/payments/', params);
  }

  async createPayment(paymentData: any) {
    return this.post<ApiResponse<any>>('/payments/', paymentData);
  }

  async getPayment(id: number) {
    return this.get<ApiResponse<any>>(`/payments/${id}/`);
  }

  // Méthodes pour les utilisateurs (admin)
  async getUsers(params?: any) {
    return this.get<PaginatedResponse<any>>('/users/', params);
  }

  async getUser(id: number) {
    return this.get<ApiResponse<any>>(`/users/${id}/`);
  }

  async updateUser(id: number, userData: any) {
    return this.patch<ApiResponse<any>>(`/users/${id}/`, userData);
  }

  async deleteUser(id: number) {
    return this.delete<ApiResponse<any>>(`/users/${id}/`);
  }

  // Méthode pour l'upload de fichiers
  async uploadFile(file: File, type: 'hotel' | 'apartment' | 'profile' = 'hotel') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    try {
      const response = await this.api.post('/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      console.error('Erreur upload:', error);
      
      // Gestion d'erreur améliorée
      if (error.response?.data) {
        const errorData = error.response.data;
        const errorMessage = errorData.error || 'Erreur lors de l\'upload';
        const details = errorData.details || '';
        
        throw new Error(`${errorMessage}${details ? `: ${details}` : ''}`);
      }
      
      throw new Error('Erreur lors de l\'upload du fichier');
    }
  }

  // Méthode pour uploader plusieurs fichiers
  async uploadMultipleFiles(files: File[], type: 'hotel' | 'apartment' | 'profile' = 'hotel') {
    const uploadPromises = files.map(file => this.uploadFile(file, type));
    return Promise.all(uploadPromises);
  }

  // Méthodes pour les statistiques (admin)
  async getDashboardStats() {
    return this.get<ApiResponse<any>>('/dashboard/stats/');
  }

  async getReservationStats(params?: any) {
    return this.get<ApiResponse<any>>('/dashboard/reservations/stats/', params);
  }

  async getRevenueStats(params?: any) {
    return this.get<ApiResponse<any>>('/dashboard/revenue/stats/', params);
  }



  // Méthodes pour la recherche
  async searchProperties(query: string, params?: any) {
    return this.get<PaginatedResponse<any>>('/search/', { q: query, ...params });
  }

  async getFeaturedProperties() {
    return this.get<ApiResponse<any>>('/properties/featured/');
  }

  // Méthodes pour les notifications
  async getNotifications() {
    return this.get<PaginatedResponse<any>>('/notifications/');
  }

  async markNotificationAsRead(id: number) {
    return this.patch<ApiResponse<any>>(`/notifications/${id}/read/`);
  }

  // Méthodes pour les paramètres
  async getSettings() {
    return this.get<ApiResponse<any>>('/settings/');
  }

  async updateSettings(settings: any) {
    return this.patch<ApiResponse<any>>('/settings/', settings);
  }
}

// Instance singleton
const apiService = new ApiService();

export default apiService; 