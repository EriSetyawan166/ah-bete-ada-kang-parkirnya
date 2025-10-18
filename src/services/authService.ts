// Service untuk authentication dengan backend NestJS
import axios from 'axios';

// Interface untuk user data
export interface User {
    id: string;
    email: string;
    name: string;
    picture?: string;
    googleId?: string;
}

// Interface untuk auth state
export interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    token: string | null;
}

// Service untuk authentication
class AuthService {
    private baseURL = import.meta.env.VITE_API_URL;
    private tokenKey = 'auth_token';
    private userKey = 'user_data';

    // Simpan token dan user data ke localStorage
    saveAuthData(token: string, user: User) {
        console.log('Saving auth data to localStorage:', { token, user });
        localStorage.setItem(this.tokenKey, token);
        localStorage.setItem(this.userKey, JSON.stringify(user));
        console.log('Auth data saved successfully');
    }

    // Ambil token dari localStorage
    getToken(): string | null {
        const token = localStorage.getItem(this.tokenKey);
        console.log('Getting token from localStorage:', token);
        return token;
    }

    // Ambil user data dari localStorage
    getUser(): User | null {
        const userData = localStorage.getItem(this.userKey);
        const user = userData ? JSON.parse(userData) : null;
        console.log('Getting user from localStorage:', user);
        return user;
    }

    // Cek apakah user sudah login
    isAuthenticated(): boolean {
        const token = this.getToken();
        const user = this.getUser();
        return !!(token && user);
    }

    // Logout user
    logout() {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
    }

    // Redirect ke Google OAuth
    loginWithGoogle() {
        window.location.href = `${this.baseURL}/auth/google`;
    }

    // Verifikasi token dengan backend
    async verifyToken(token: string): Promise<User | null> {
        try {
            const response = await axios.get(`${this.baseURL}/auth/verify`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            // Backend mengembalikan data dalam format: { data: { user: {...} }, status: 200, message: "..." }
            const userData = response.data.data.user;
            
            // Mapping dari format backend ke format frontend
            return {
                id: userData.uuid,
                email: userData.email,
                name: userData.name,
                picture: userData.picture,
                googleId: userData.googleId
            };
        } catch (error) {
            console.error('Token verification failed:', error);
            return null;
        }
    }

    // Ambil profile user dari backend
    async getUserProfile(): Promise<User | null> {
        const token = this.getToken();
        if (!token) return null;

        try {
            const response = await axios.get(`${this.baseURL}/auth/profile`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            // Backend mengembalikan data dalam format: { data: { user: {...} }, status: 200, message: "..." }
            const userData = response.data.data.user;
            
            // Mapping dari format backend ke format frontend
            return {
                id: userData.uuid,
                email: userData.email,
                name: userData.name,
                picture: userData.picture,
                googleId: userData.googleId
            };
        } catch (error) {
            console.error('Failed to get user profile:', error);
            return null;
        }
    }

    // Setup axios interceptor untuk menambahkan token ke semua request
    setupAxiosInterceptors() {
        axios.interceptors.request.use(
            (config) => {
                const token = this.getToken();
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        // Handle 401 responses (unauthorized)
        axios.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    this.logout();
                    window.location.href = '/login';
                }
                return Promise.reject(error);
            }
        );
    }
}

// Export singleton instance
export const authService = new AuthService();

// Setup axios interceptors saat service diimport
authService.setupAxiosInterceptors();
