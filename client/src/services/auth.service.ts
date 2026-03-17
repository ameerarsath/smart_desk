import api from '@/lib/axiosIntance';
import type { LoginCredentials, RegisterData, AuthResponse } from '@/types/auth.types';

export const authService = {
    // Register a new user
    register: async (data: RegisterData): Promise<AuthResponse> => {
        const response = await api.post('/auth/register', data);
        return response.data;
    },

    // Login user
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    // Get current user info
    me: async (): Promise<AuthResponse> => {
        const response = await api.get('/auth/me');
        return response.data;
    },

    // Logout user
    logout: async (): Promise<AuthResponse> => {
        const response = await api.post('/auth/logout');
        return response.data;
    },

    // Refresh token
    refresh: async (): Promise<AuthResponse> => {
        const response = await api.post('/auth/refresh');
        return response.data;
    },


};