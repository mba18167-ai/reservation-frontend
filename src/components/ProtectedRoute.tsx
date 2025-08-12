import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requireAdmin = false }) => {
  const { isLoggedIn, isAdminLoggedIn } = useAuth();

  if (requireAdmin) {
    if (!isAdminLoggedIn) {
      return <Navigate to="/login" replace />;
    }
  } else {
    if (!isLoggedIn && !isAdminLoggedIn) {
      return <Navigate to="/login" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute; 