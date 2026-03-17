export interface User {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'agent' | 'user';
}

export interface AuthResponse {
    success: boolean;
    message: string;
    user?: User;
    error?: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    name: string;
    email: string;
    password: string;
    role?: 'admin' | 'agent' | 'user';
}

export interface ChangePasswordData {
    currentPassword: string;
    newPassword: string;
}