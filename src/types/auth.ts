import type {
  LoginResponse,
  LoginUser,
  RegisteredUser,
  LoginRequest,
} from '@/contracts/generated/auth-identity/auth-identity.v1';

/** What the server sends about a signed-in or just-registered user (auth-identity contract). */
export type SessionUser = LoginUser | RegisteredUser;

/**
 * The signed-in user the app keeps (auth context, localStorage). Same fields as the contract's
 * LoginUser, except `profile` is always present: the auth context fills in an empty name when the
 * server leaves it out.
 */
export type User = Omit<LoginUser, 'profile'> & {
  profile: {
    firstName: string;
    lastName: string;
    dateOfBirth?: string | null;
    gender?: string | null;
    address?: string | null;
  };
};

/** The login/register reply. The `data` is LoginResponse or RegisteredUser from the contract. */
export interface AuthResponse {
  success: boolean;
  message?: string;
  error?: string;
  data: LoginResponseData | RegisterResponseData;
}

export type LoginResponseData = LoginResponse;
export type RegisterResponseData = RegisteredUser;

export interface AuthError {
  success: false;
  error: string;
  message?: string;
}

export type LoginCredentials = LoginRequest;

export interface RegisterCredentials {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  userType: 'patient' | 'staff';
  /** REG-1: patients give identification only (no health questions). */
  dateOfBirth?: string;
  sex?: 'male' | 'female' | 'other';
  idType?: 'national_id' | 'passport' | 'refugee_id' | 'birth_certificate';
  idNumber?: string;
  dataUseConsent?: { accepted: true; version: string };
}