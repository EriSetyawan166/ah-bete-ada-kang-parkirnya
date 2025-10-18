import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Interface untuk props ProtectedRoute
interface ProtectedRouteProps {
    children: React.ReactNode;
}

// Komponen untuk melindungi route yang memerlukan authentication
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const { authState } = useAuth();
    const location = useLocation();

    // Jika belum login, redirect ke halaman login
    if (!authState.isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
