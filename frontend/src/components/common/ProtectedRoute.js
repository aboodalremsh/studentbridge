/**
 * ProtectedRoute.js — Role-Based Route Guard
 *
 * Wraps a React Router route to enforce authentication and role checks.
 * Usage: <ProtectedRoute roles={["student"]}><Dashboard /></ProtectedRoute>
 *
 * If the user is not logged in → redirects to /login.
 * If the user has the wrong role → redirects to /.
 * While auth is loading (app first load) → shows a spinner.
 */
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading…</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    
    const dashboards = { student: '/student', company: '/company', admin: '/admin' };
    return <Navigate to={dashboards[user.role] || '/login'} replace />;
  }

  return children;
}
