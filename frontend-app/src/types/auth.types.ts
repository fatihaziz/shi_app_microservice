/**
 * User roles
 */
export type Role = 'admin' | 'project_manager';

/**
 * User entity
 */
export interface User {
    id: number;
    name: string;
    email: string;
    role: Role;
    created_at?: string;
    updated_at?: string;
}

/**
 * Login request payload
 */
export interface LoginRequest {
    email: string;
    password: string;
}

/**
 * Login response data
 */
export interface LoginResponseData {
    user: User;
    accessToken: string;
    refreshToken: string;
}

/**
 * Refresh token request
 */
export interface RefreshRequest {
    refreshToken: string;
}

/**
 * Refresh token response data
 */
export interface RefreshResponseData {
    accessToken: string;
}

/**
 * Auth context state
 */
export interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
}
