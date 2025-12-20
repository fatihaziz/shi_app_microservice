import axios, { InternalAxiosRequestConfig, AxiosError } from 'axios';

// Base URLs for each microservice
const API_URLS = {
    identity: process.env.NEXT_PUBLIC_IDENTITY_API_URL || 'http://localhost:3001/api',
    resource: process.env.NEXT_PUBLIC_RESOURCE_API_URL || 'http://localhost:3002/api',
    operations: process.env.NEXT_PUBLIC_OPERATIONS_API_URL || 'http://localhost:3003/api',
};

// Create axios instance for Identity Service
export const identityApi = axios.create({
    baseURL: API_URLS.identity,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Create axios instance for Resource Service
export const resourceApi = axios.create({
    baseURL: API_URLS.resource,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Create axios instance for Operations Service
export const operationsApi = axios.create({
    baseURL: API_URLS.operations,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Helper to get token
const getAccessToken = () => {
    if (typeof window !== 'undefined') {
        return sessionStorage.getItem('accessToken');
    }
    return null;
};

const getRefreshToken = () => {
    if (typeof window !== 'undefined') {
        return sessionStorage.getItem('refreshToken');
    }
    return null;
};

// Flag to prevent multiple refresh calls
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
    refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
    refreshSubscribers.forEach(cb => cb(token));
    refreshSubscribers = [];
};

// Request interceptor - add token to all requests
const requestInterceptor = (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
};

// Response interceptor - handle token refresh on 401
const responseErrorInterceptor = async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // If 401 and not already retrying
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
        if (isRefreshing) {
            // Wait for refresh to complete
            return new Promise(resolve => {
                subscribeTokenRefresh((token: string) => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    resolve(axios(originalRequest));
                });
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken = getRefreshToken();
        if (!refreshToken) {
            // No refresh token, redirect to login
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('accessToken');
                sessionStorage.removeItem('refreshToken');
                window.location.href = '/login';
            }
            return Promise.reject(error);
        }

        try {
            const response = await identityApi.post('/auth/refresh', { refreshToken });
            const { accessToken } = response.data.data;

            if (typeof window !== 'undefined') {
                sessionStorage.setItem('accessToken', accessToken);
            }

            isRefreshing = false;
            onRefreshed(accessToken);

            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return axios(originalRequest);
        } catch (refreshError) {
            isRefreshing = false;
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('accessToken');
                sessionStorage.removeItem('refreshToken');
                window.location.href = '/login';
            }
            return Promise.reject(refreshError);
        }
    }

    return Promise.reject(error);
};

// Apply interceptors to all instances
[identityApi, resourceApi, operationsApi].forEach(instance => {
    instance.interceptors.request.use(requestInterceptor);
    instance.interceptors.response.use(
        response => response,
        responseErrorInterceptor
    );
});
