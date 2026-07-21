import axios, { AxiosError } from 'axios';
import type { ApiResponse } from '@/types/api';

export const TOKEN_KEY = 'rehal_token';

/** Single axios instance for the whole app. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
});

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

/** AuthContext registers its logout here so 401/403 anywhere logs the user out. */
export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorized = handler;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) onUnauthorized?.();
    return Promise.reject(error);
  },
);

/** Typed helpers — always unwrap to the ApiResponse envelope. */
export async function apiGet<T>(url: string): Promise<ApiResponse<T>> {
  return (await api.get<ApiResponse<T>>(url)).data;
}
export async function apiPost<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
  return (await api.post<ApiResponse<T>>(url, body)).data;
}
export async function apiPatch<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
  return (await api.patch<ApiResponse<T>>(url, body)).data;
}
export async function apiDelete<T>(url: string): Promise<ApiResponse<T>> {
  return (await api.delete<ApiResponse<T>>(url)).data;
}
