/* eslint-disable @typescript-eslint/no-explicit-any */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
'use client';

import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { InputField } from './InputField';
import { useAuthHooks } from '../../hooks/useAuth';
import { LoginCredentials, RegisterCredentials } from '../../types/auth';
import { useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';
import common from '@/i18n/messages/common';
import React, { useState } from 'react';
import Link from 'next/link';
import { DataUseConsentBox, EMPTY_IDENTITY, IdentityFields, useIdentityProblemText } from '@/components/identity/IdentityFields';
import { identityProblem, todayInKigali } from '@/lib/billing';
import { DATA_USE_CONSENT_VERSION } from '@/lib/api/identity';
import identityText from '@/i18n/messages/identity';

interface AuthFormProps {
  type: 'login' | 'register';
}

export function AuthForm({ type }: AuthFormProps) {
  const t = useT(auth);
  const tc = useT(common);
  const { handleAuth, loading, error } = useAuthHooks();
  const ti = useT(identityText);
  const problemText = useIdentityProblemText();
  // REG-1: identification only, for patients. Staff sign-ups keep name, phone and email.
  const [identity, setIdentity] = useState(EMPTY_IDENTITY);
  const [consent, setConsent] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Validation messages in the chosen language (the rules are unchanged).
  const schema = useMemo(() => {
    const login = z.object({
      email: z.string().email(t('errEmail')),
      password: z.string().min(6, t('errPasswordMin6')),
    });
    if (type === 'login') return login;
    return login.extend({
      firstName: z.string().min(1, t('errFirstName')),
      lastName: z.string().min(1, t('errLastName')),
      phoneNumber: z.string().min(10, t('errPhoneDigits')).regex(/^\+?\d+$/, t('errPhoneDigits')),
      userType: z.enum(['patient', 'staff']),
    });
  }, [t, type]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LoginCredentials | RegisterCredentials>({
    resolver: zodResolver(schema),
    defaultValues: type === 'register' ? { userType: 'patient' } : {},
  });

  const isPatient = type === 'register' && watch('userType') === 'patient';
  const problem = isPatient ? identityProblem(identity, todayInKigali()) : null;

  const onSubmit = (data: LoginCredentials | RegisterCredentials) => {
    setLocalError(null);
    if (type === 'register' && data.userType === 'patient') {
      if (problem) return setLocalError(problemText(problem));
      if (!consent) return setLocalError(ti('errConsent'));
      handleAuth(
        {
          ...data,
          dateOfBirth: identity.dateOfBirth,
          sex: identity.sex as RegisterCredentials['sex'],
          idType: identity.idType as RegisterCredentials['idType'],
          idNumber: identity.idNumber.trim(),
          dataUseConsent: { accepted: true, version: DATA_USE_CONSENT_VERSION },
        },
        type,
      );
      return;
    }
    handleAuth(data, type);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {type === 'register' && (
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">{t('joiningAs')}</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'patient', title: t('rolePatient'), text: t('rolePatientText') },
                { value: 'staff', title: t('roleStaff'), text: t('roleStaffText') },
              ].map((option) => (
                <label
                  key={option.value}
                  className="cursor-pointer rounded-xl border border-input bg-white p-3 transition hover:border-brand-300 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand-500/20 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                >
                  <input type="radio" value={option.value} {...register('userType')} className="sr-only" />
                  <span className="block text-sm font-semibold text-slate-900">{option.title}</span>
                  <span className="block text-xs text-slate-500">{option.text}</span>
                </label>
              ))}
            </div>
            {errors.userType && <p className="mt-1.5 text-xs text-rose-600">{(errors.userType as any).message}</p>}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label={t('firstName')} name="firstName" type="text" autoComplete="given-name" register={register} error={errors.firstName as any} required />
            <InputField label={t('lastName')} name="lastName" type="text" autoComplete="family-name" register={register} error={errors.lastName as any} required />
          </div>

          <InputField label={t('phoneNumber')} name="phoneNumber" type="tel" autoComplete="tel" placeholder={t('phoneNumberPlaceholder')} register={register} error={errors.phoneNumber as any} required />
          {isPatient ? (
            <>
              <p className="text-xs text-muted-foreground">{ti('phoneConfirmLater')}</p>
              <IdentityFields value={identity} onChange={setIdentity} idPrefix="reg" />
              {problem === 'under16' ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900" role="status">
                  {ti('under16')}{' '}
                  <Link href="/login" className="font-semibold underline underline-offset-4">{ti('under16Link')}</Link>
                </div>
              ) : null}
              <DataUseConsentBox checked={consent} onChange={setConsent} idPrefix="reg" />
            </>
          ) : null}
        </>
      )}

      <InputField label={t('email')} name="email" type="email" autoComplete="email" placeholder={t('emailPlaceholder')} register={register} error={errors.email as any} required />

      <InputField
        label={t('passwordLabel')}
        name="password"
        type="password"
        autoComplete={type === 'login' ? 'current-password' : 'new-password'}
        register={register}
        error={errors.password as any}
        required
      />

      {localError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700" role="alert">
          {localError}
        </div>
      )}

      {error && !localError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700" role="alert">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || (isPatient && problem === 'under16')}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden /> : null}
        {loading ? t('pleaseWait') : type === 'login' ? tc('signIn') : t('createAccount')}
      </button>
    </form>
  );
}
