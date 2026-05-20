/**
 * context/AuthContext.js — Global Authentication State
 *
 * Provides user authentication state to every component in the app
 * using React's Context API.
 *
 * What it does:
 *   - Stores the logged-in user object (id, email, role)
 *   - Persists the JWT token in localStorage between page refreshes
 *   - Re-validates the token on app load by calling GET /api/auth/me
 *   - Exposes saveAuth() (call after login/register) and logout()
 *
 * How to consume it:
 *   import { useAuth } from '../../context/AuthContext';
 *   const { user, logout } = useAuth();
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

/**
 * AuthContext — the React context object.
 * null as default means "no auth info yet".
 */
const AuthContext = createContext(null);

/**
 * AuthProvider — wraps the entire app (in index.js / App.js).
 *
 * State:
 *   user    — the authenticated user object, or null if not logged in
 *   loading — true while we're checking localStorage on first load
 *
 * On mount (useEffect with []):
 *   1. Check localStorage for a saved JWT token.
 *   2. If found, attach it to every future Axios request via the default header.
 *   3. Call GET /api/auth/me to verify the token is still valid and get fresh user data.
 *   4. Set user state (or clear token if the call fails).
 *
 * @param {React.ReactNode} children - All child components that need auth
 */
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sb_token');

    if (token) {
      /* Attach token to all future Axios requests as a default header */
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      /* Verify token is still valid and get the user object from the backend */
      api.get('/auth/me')
        .then(({ data }) => {
          console.log("AUTH /auth/me RESPONSE:", data);
          /* data.user is returned by the backend; fall back to data itself for safety */
          setUser(data?.user || data || null);
        })
        .catch((err) => {
          /* Token was invalid or expired — clear everything */
          console.log("AUTH ERROR /auth/me:", err);
          localStorage.removeItem('sb_token');
          setUser(null);
        })
        .finally(() => setLoading(false));

    } else {
      /* No token in storage — user is not logged in */
      setLoading(false);
    }
  }, []);

  /**
   * saveAuth — called after successful login or register.
   *
   * @param {string} token    - JWT returned by the backend
   * @param {object} userData - user object { id, email, role }
   *
   * Stores the token in localStorage and sets the Authorization header
   * so all subsequent API calls are automatically authenticated.
   */
  function saveAuth(token, userData) {
    localStorage.setItem('sb_token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData?.user || userData || null);
  }

  /**
   * logout — clears the user session completely.
   *
   * Removes the token from localStorage, deletes the Axios default header,
   * and resets the user state to null. React Router will then redirect
   * away from protected pages via ProtectedRoute.
   */
  function logout() {
    localStorage.removeItem('sb_token');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  }

  return (
    /* Provide user, loading flag, and auth functions to all child components */
    <AuthContext.Provider value={{ user, loading, saveAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth — custom hook for consuming auth context.
 *
 * @returns {{ user, loading, saveAuth, logout }}
 *
 * Usage:
 *   const { user } = useAuth();      // get current user
 *   const { logout } = useAuth();    // log out action
 */
export function useAuth() {
  return useContext(AuthContext);
}
