import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="flex flex-col items-center gap-4">
          {/* Stunning glowing spinner */}
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-primary-600 dark:border-slate-800 dark:border-t-primary-500"></div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
            Loading session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
