import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { AuthResponse, LoginCredentials, RegisterCredentials } from '../../types/auth';
import { safeLocalStorage } from '../storage';
import { PORTAL } from '../portal';

/** Owner oversight: every request names the app it comes from (X-IsanoMed-App), so the owner feed can say which app acted. */
export const APP_NAME = ({ app: 'patient_web', clinical: 'clinical_portal', facility: 'facility_portal', admin: 'admin_portal' } as const)[PORTAL];

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'X-IsanoMed-App': APP_NAME,
  },
});

api.interceptors.request.use((config) => {
  const token = safeLocalStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Sent on window when the API answers 403 FEATURE_OFF, so the feature switches are loaded again. */
export const FEATURE_OFF_EVENT = 'isanomed:feature-off';

/** Sent on window when the API answers 402 PAYMENT_REQUIRED; detail = {feature, amountRwf, receivedBy}. */
export const PAYMENT_REQUIRED_EVENT = 'isanomed:payment-required';
export interface PaymentRequiredDetail { feature: string; amountRwf: number; currency?: string; receivedBy?: string }

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const body = error.response?.data as { code?: string; error?: { code?: string } } | undefined;
    if (error.response?.status === 403 && (body?.error?.code ?? body?.code) === 'FEATURE_OFF' && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(FEATURE_OFF_EVENT));
    }
    if (error.response?.status === 402 && (body?.error?.code ?? body?.code) === 'PAYMENT_REQUIRED' && typeof window !== 'undefined') {
      const raw = error.response.data as { details?: PaymentRequiredDetail; error?: { details?: PaymentRequiredDetail } };
      const detail = raw.error?.details ?? raw.details;
      if (detail?.feature) window.dispatchEvent(new CustomEvent<PaymentRequiredDetail>(PAYMENT_REQUIRED_EVENT, { detail }));
    }
    // Only a signed-in session that has expired should send the user to log in again.
    // Auth calls (for example a bad verification token) report their own errors.
    const url = error.config?.url ?? '';
    const hadSession = Boolean(error.config?.headers?.Authorization);
    // Signing a prescription re-checks the password: a wrong password there is a 401 that must not
    // end the session (the form shows "Password is not correct").
    const passwordCheck = /\/prescriptions\/[^/]+\/sign$/.test(url);
    if (error.response?.status === 401 && hadSession && !url.startsWith('/auth/') && !passwordCheck) {
      safeLocalStorage.removeItem('accessToken');
      safeLocalStorage.removeItem('refreshToken');
      safeLocalStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const login = async (credentials: LoginCredentials): Promise<AuthResponse['data']> => {
  try {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Login failed');
    }
    return response.data.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string; error?: string }>;
    throw err.response?.data?.message || err.response?.data?.error || 'Login failed';
  }
};

export const register = async (credentials: RegisterCredentials): Promise<AuthResponse['data']> => {
  try {
    const response = await api.post<AuthResponse>('/auth/register', credentials);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Registration failed');
    }
    return response.data.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string; error?: string | { message?: string }; details?: unknown }>;
    const data = err.response?.data;
    // REG-1: the API names the field it refused (for example "Under 16, a parent or guardian registers you").
    const fields = (Array.isArray(data?.details) ? (data.details as unknown[]).flat(2) : [])
      .map((d) => (d && typeof d === 'object' ? (d as { message?: string }).message : undefined))
      .filter((m): m is string => !!m);
    const main = data?.message || (typeof data?.error === 'object' ? data.error?.message : data?.error);
    throw [main, ...fields].filter(Boolean).join(' ') || 'Registration failed';
  }
};

// Add explicit get function
export const get = async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  try {
    const response = await api.get<T>(url, config);
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string; error?: string }>;
    throw err.response?.data?.message || err.response?.data?.error || 'Request failed';
  }
};

export const post = async <T>(url: string, data: unknown): Promise<T> => {
  const response = await api.post(url, data);
  return response.data;
};

export const put = async <T>(url: string, data: unknown): Promise<T> => {
  const response = await api.put(url, data);
  return response.data;
};

export const del = async <T>(url: string): Promise<T> => {
  const response = await api.delete(url);
  return response.data;
};

export default api;