import { identityApi } from './axios';
import type {
    ApiResponse,
    LoginRequest,
    LoginResponseData,
    RefreshRequest,
    RefreshResponseData,
    User
} from '@/types';

export const authService = {
    /**
     * POST /api/auth/login
     * Login user and get tokens
     */
    login: async (data: LoginRequest): Promise<ApiResponse<LoginResponseData>> => {
        const response = await identityApi.post('/auth/login', data);
        return response.data;
    },

    /**
     * POST /api/auth/refresh
     * Refresh access token
     */
    refresh: async (data: RefreshRequest): Promise<ApiResponse<RefreshResponseData>> => {
        const response = await identityApi.post('/auth/refresh', data);
        return response.data;
    },

    /**
     * POST /api/auth/validate
     * Validate current token (requires auth)
     */
    validate: async (): Promise<ApiResponse<{ user: User }>> => {
        const response = await identityApi.post('/auth/validate');
        return response.data;
    },

    /**
     * GET /api/auth/me
     * Get current user info (requires auth)
     */
    me: async (): Promise<ApiResponse<User>> => {
        const response = await identityApi.get('/auth/me');
        return response.data;
    },
};
