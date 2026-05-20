/**
 * services/api.js — Axios HTTP Client Instance
 *
 * Creates a pre-configured Axios instance used by all API calls.
 *
 * Why a shared instance?
 *   - The baseURL is set once here so every call uses the right server.
 *   - The Authorization header is added once (in AuthContext.js) and then
 *     automatically included in every request made with this instance.
 *   - Interceptors can be added here later for global error handling.
 *
 * Usage:
 *   import api from './api';
 *   api.get('/student/profile')
 *   api.post('/auth/login', { email, password })
 */
import axios from "axios";

/**
 * api — shared Axios instance.
 *
 * baseURL: All relative paths like '/auth/login' become
 *          'http://localhost:5000/api/auth/login'.
 */
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
