'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api, { login, register } from '../lib/api/api';
import { useAuth } from '../lib/api/auth';
import { PORTAL } from '../lib/portal';
import { allowedIn, homeIn, mainPortalOf, portalHost } from '../lib/portals';
import { translate } from '@/i18n/runtime';
import auth from '@/i18n/messages/auth';
import { LoginCredentials, RegisterCredentials, LoginResponseData, RegisterResponseData } from '../types/auth';

export function useAuthHooks() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, userId, doctorId, patientId, setUser, setTokens, logout, isAuthenticated } = useAuth();
  const router = useRouter();

  const handleAuth = async (
    credentials: LoginCredentials | RegisterCredentials,
    endpoint: 'login' | 'register'
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await (endpoint === 'login'
        ? login(credentials as LoginCredentials)
        : register(credentials as RegisterCredentials));

      if (endpoint === 'login') {
        const { accessToken, refreshToken, user } = response as LoginResponseData;

        // Section 2.2: each portal serves its own audience. Do not keep a session here for an
        // account that cannot use this portal; end it and say where to sign in.
        if (!allowedIn(PORTAL, user.userType)) {
          api.post('/auth/logout', undefined, { headers: { Authorization: `Bearer ${accessToken}` } }).catch(() => undefined);
          setError(translate(auth, 'wrongPortal', { host: portalHost(mainPortalOf(user.userType)) }));
          return;
        }

        // Set user data first (which includes doctorId/patientId)
        setUser(user);
        // Then set tokens
        setTokens(accessToken, refreshToken);

        // setUser and setTokens already called above

        // Each account starts at its home in this portal.
        router.push(homeIn(PORTAL, user.userType));
      } else {
        // For registration, we might not get tokens immediately
        const userData = response as RegisterResponseData;
        setUser(userData);

        // Registration successful

        // Redirect to login page after successful registration
        router.push('/login');
      }
    } catch (err: unknown) {
      // Improved error handling
      let errorMessage = translate(auth, 'errAuth');

      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response: { data?: { message?: string; error?: string } } };
        if (axiosErr.response.data?.message) {
          errorMessage = axiosErr.response.data.message;
        } else if (axiosErr.response.data?.error) {
          errorMessage = axiosErr.response.data.error;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }

      setError(errorMessage);
      console.error('Authentication error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  // Helper functions to access IDs easily
  const getCurrentUserId = () => userId;
  const getCurrentDoctorId = () => doctorId;
  const getCurrentPatientId = () => patientId;

  return {
    user,
    userId,
    doctorId,
    patientId,
    handleAuth,
    handleLogout,
    loading,
    error,
    isAuthenticated,
    setUser,
    getCurrentUserId,
    getCurrentDoctorId,
    getCurrentPatientId
  };
}