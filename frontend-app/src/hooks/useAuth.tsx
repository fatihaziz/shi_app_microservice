'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '@/api';
import type { User, LoginRequest, AuthState } from '@/types';

interface AuthContextType extends AuthState {
    login: (data: LoginRequest) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if user is already logged in
        const checkAuth = async () => {
            const token = sessionStorage.getItem('accessToken');
            if (token) {
                try {
                    const response = await authService.me();
                    setUser(response.data);
                } catch (error) {
                    // Token invalid, clear storage
                    sessionStorage.removeItem('accessToken');
                    sessionStorage.removeItem('refreshToken');
                }
            }
            setIsLoading(false);
        };
        checkAuth();
    }, []);

    const login = async (data: LoginRequest) => {
        const response = await authService.login(data);
        if (response.success) {
            sessionStorage.setItem('accessToken', response.data.accessToken);
            sessionStorage.setItem('refreshToken', response.data.refreshToken);
            setUser(response.data.user);
        } else {
            throw new Error(response.message);
        }
    };

    const logout = () => {
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('refreshToken');
        setUser(null);
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            login,
            logout,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
