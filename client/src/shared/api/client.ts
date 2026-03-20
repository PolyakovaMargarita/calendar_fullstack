import axios from 'axios';

/** Axios instance: `VITE_API_BASE` in prod, or empty string + Vite dev proxy. */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? '',
  headers: { 'Content-Type': 'application/json' },
});
