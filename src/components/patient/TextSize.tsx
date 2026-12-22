'use client';

import { useEffect } from 'react';
import { useAuthHooks } from '@/hooks/useAuth';
import { usePatientPreferences } from '@/hooks/usePatientHealth';

// PB09: the patient's text size applies to the whole app. Saved preferences live on the server
// (so they follow the patient to other devices); the last value is also kept locally so the page
// does not jump while preferences load.

const SIZES = { normal: '100%', large: '112.5%', larger: '125%' } as const;
const STORAGE_KEY = 'isanomed.textSize';

export const applyTextSize = (size: keyof typeof SIZES) => {
  document.documentElement.style.fontSize = SIZES[size] ?? SIZES.normal;
  try {
    localStorage.setItem(STORAGE_KEY, size);
  } catch {
    // Private browsing: the server value still applies on the next load.
  }
};

function PatientTextSize() {
  const { data } = usePatientPreferences();
  useEffect(() => {
    if (data?.textSize) applyTextSize(data.textSize);
  }, [data?.textSize]);
  return null;
}

export default function TextSize() {
  const { user } = useAuthHooks();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as keyof typeof SIZES | null;
      if (saved && saved in SIZES) document.documentElement.style.fontSize = SIZES[saved];
    } catch {
      // ignore
    }
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, []);

  return user?.userType === 'patient' ? <PatientTextSize /> : null;
}
