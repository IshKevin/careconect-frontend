import api from './api';
import type {
  LoginResponse,
  PhoneCodeRequested,
  PhoneRegisterRequest,
  PhoneSignInOptions,
  PhoneSignInResult,
  PhoneSignedIn,
} from '@/contracts/generated/auth-identity/auth-identity.v1';

// Rwanda access: sign-in by phone and SMS code (auth-identity contract, /auth/phone/*).
// Each reply is wrapped in { success, data }.

type Envelope<T> = { success: boolean; data: T };

export const getPhoneSignInOptions = async () => (await api.get<Envelope<PhoneSignInOptions>>('/auth/phone/options')).data.data;

export const requestPhoneCode = async (phoneNumber: string, purpose: 'sign_in' | 'reset') =>
  (await api.post<Envelope<PhoneCodeRequested>>('/auth/phone/request-code', { phoneNumber, purpose })).data.data;

export const verifyPhoneCode = async (phoneNumber: string, code: string) =>
  (await api.post<Envelope<PhoneSignInResult>>('/auth/phone/verify', { phoneNumber, code })).data.data;

export const registerWithPhone = async (body: PhoneRegisterRequest) =>
  (await api.post<Envelope<PhoneSignedIn>>('/auth/phone/register', body)).data.data;

export const loginWithPhone = async (phoneNumber: string, password: string) =>
  (await api.post<Envelope<LoginResponse>>('/auth/login', { phoneNumber, password })).data.data;

export const resetPasswordWithCode = async (body: { phoneNumber: string; code: string; newPassword: string; confirmPassword: string }) =>
  (await api.post<Envelope<{ message: string }>>('/auth/phone/reset-password', body)).data.data;

/** Accepts 07..., 2507..., +250 7... with spaces or dashes; gives +250XXXXXXXXX or null. */
export const normalizeRwandaPhone = (input: string): string | null => {
  const digits = input.replace(/[\s().-]/g, '');
  let phone = digits;
  if (/^0\d{9}$/.test(digits)) phone = `+250${digits.slice(1)}`;
  else if (/^250\d{9}$/.test(digits)) phone = `+${digits}`;
  else if (/^00250\d{9}$/.test(digits)) phone = `+${digits.slice(2)}`;
  return /^\+250\d{9}$/.test(phone) ? phone : null;
};
