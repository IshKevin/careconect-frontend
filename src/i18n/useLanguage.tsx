'use client';

import { useCallback, useEffect } from 'react';
import { useAuth } from '@/lib/api/auth';
import { usePatientPreferences, useSavePreferences } from '@/hooks/usePatientHealth';
import { useI18n } from './I18nProvider';
import { isLang, type Lang } from './types';

/** Languages the patient preference on the server can hold today (the contract has no French yet). */
const SERVER_LANGS: readonly Lang[] = ['en', 'rw'];

/**
 * Change the language now and keep the choice: in a cookie on this browser, and for a signed-in patient
 * also in their saved preferences, so it follows them to the mobile app, SMS and other devices.
 */
export function useChangeLanguage() {
  const { lang, setLang } = useI18n();
  const { user } = useAuth();
  const save = useSavePreferences();
  const isPatient = user?.userType === 'patient';
  const change = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      setLang(next);
      if (isPatient && SERVER_LANGS.includes(next)) save.mutate({ language: next as 'en' | 'rw' });
    },
    [lang, setLang, isPatient, save],
  );
  return { lang, change };
}

function PatientLanguageSync() {
  const { lang, chosen, setLang } = useI18n();
  const { data } = usePatientPreferences();
  useEffect(() => {
    // A language saved on the account applies on a browser that has not chosen one itself.
    if (!chosen && data?.updatedAt && isLang(data.language) && data.language !== lang) setLang(data.language);
  }, [chosen, data?.updatedAt, data?.language, lang, setLang]);
  return null;
}

/** Applies a patient's saved language on a new browser. Rendered once in the signed-in layout. */
export function LanguagePreferenceSync() {
  const { user } = useAuth();
  return user?.userType === 'patient' ? <PatientLanguageSync /> : null;
}
