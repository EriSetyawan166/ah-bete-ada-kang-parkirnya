import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '../services/authService';
import type { User, AuthState } from '../services/authService';

// Context untuk authentication
interface AuthContextType {
    authState: AuthState;
    login: () => void;
    logout: () => void;
    refreshUser: () => Promise<void>;
    refreshAuthState: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider untuk authentication context
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [authState, setAuthState] = useState<AuthState>({
        isAuthenticated: false,
        user: null,
        token: null
    });

    // Initialize auth state dari localStorage
    useEffect(() => {
        const initializeAuth = async () => {
            console.log('Initializing auth state...');
            const token = authService.getToken();
            const user = authService.getUser();
            
            console.log('Token from localStorage:', token);
            console.log('User from localStorage:', user);
            
            if (token && user) {
                // Verifikasi token dengan backend
                try {
                    console.log('Verifying token with backend...');
                    const verifiedUser = await authService.verifyToken(token);
                    console.log('Verified user:', verifiedUser);
                    
                    if (verifiedUser) {
                        setAuthState({
                            isAuthenticated: true,
                            user: verifiedUser,
                            token: token
                        });
                        console.log('Auth state set to authenticated');
                    } else {
                        // Token tidak valid, hapus dari localStorage
                        console.log('Token verification failed, logging out');
                        authService.logout();
                        setAuthState({
                            isAuthenticated: false,
                            user: null,
                            token: null
                        });
                    }
                } catch (error) {
                    console.error('Token verification failed:', error);
                    authService.logout();
                    setAuthState({
                        isAuthenticated: false,
                        user: null,
                        token: null
                    });
                }
            } else {
                console.log('No token or user found, setting to unauthenticated');
                setAuthState({
                    isAuthenticated: false,
                    user: null,
                    token: null
                });
            }
        };

        initializeAuth();
    }, []);

    // Fungsi login
    const login = () => {
        authService.loginWithGoogle();
    };

    // Fungsi logout
    const logout = () => {
        authService.logout();
        setAuthState({
            isAuthenticated: false,
            user: null,
            token: null
        });
    };

    // Fungsi refresh user data
    const refreshUser = async () => {
        try {
            const user = await authService.getUserProfile();
            if (user) {
                setAuthState(prev => ({
                    ...prev,
                    user: user
                }));
            }
        } catch (error) {
            console.error('Failed to refresh user:', error);
        }
    };

    // Fungsi untuk refresh auth state dari localStorage
    const refreshAuthState = async () => {
        console.log('Refreshing auth state from localStorage...');
        const token = authService.getToken();
        const user = authService.getUser();
        
        if (token && user) {
            try {
                const verifiedUser = await authService.verifyToken(token);
                if (verifiedUser) {
                    setAuthState({
                        isAuthenticated: true,
                        user: verifiedUser,
                        token: token
                    });
                    console.log('Auth state refreshed successfully');
                } else {
                    authService.logout();
                    setAuthState({
                        isAuthenticated: false,
                        user: null,
                        token: null
                    });
                }
            } catch (error) {
                console.error('Token verification failed during refresh:', error);
                authService.logout();
                setAuthState({
                    isAuthenticated: false,
                    user: null,
                    token: null
                });
            }
        } else {
            setAuthState({
                isAuthenticated: false,
                user: null,
                token: null
            });
        }
    };

    const value: AuthContextType = {
        authState,
        login,
        logout,
        refreshUser,
        refreshAuthState
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Hook untuk menggunakan auth context
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
