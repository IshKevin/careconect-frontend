'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { authInputClass } from '@/components/Auth/AuthShell';
import { usePhoneAuthText } from '@/features/phone-auth/strings';
import api from '@/lib/api/api';
import { useAuth } from '@/lib/api/auth';
import {
  getPhoneSignInOptions,
  loginWithPhone,
  normalizeRwandaPhone,
  registerWithPhone,
  requestPhoneCode,
  verifyPhoneCode,
} from '@/lib/api/phone-auth';
import { PORTAL } from '@/lib/portal';
import { allowedIn, homeIn, mainPortalOf, portalHost } from '@/lib/portals';
import type { LoginResponse, PhoneCodeRequested, PhoneRegisterRequest } from '@/contracts/generated/auth-identity/auth-identity.v1';
import { DataUseConsentBox, EMPTY_IDENTITY, IdentityFields, useIdentityProblemText } from '@/components/identity/IdentityFields';
import { identityProblem, todayInKigali } from '@/lib/billing';
import { DATA_USE_CONSENT_VERSION } from '@/lib/api/identity';
import { useT } from '@/i18n/I18nProvider';
import identityText from '@/i18n/messages/identity';

// Rwanda access: sign in or create an account with a mobile number and a code sent by SMS (patients).
// A patient who chose a password can also sign in with phone and password. Sign-up asks for
// identification only (REG-1): date of birth, sex, ID type and number, and the data-use consent.
type Step = 'phone' | 'code' | 'register' | 'password';

const label = 'mb-1.5 block text-sm font-medium text-slate-700';

export function PhoneSignIn() {
  const T = usePhoneAuthText();
  const router = useRouter();
  const { setUser, setTokens } = useAuth();
  const [step, setStep] = useState<Step>('phone');
  const [smsAvailable, setSmsAvailable] = useState(true);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState<PhoneCodeRequested | null>(null);
  const [ticket, setTicket] = useState<{ token: string; phone: string } | null>(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [identity, setIdentity] = useState(EMPTY_IDENTITY);
  const [consent, setConsent] = useState(false);
  const ti = useT(identityText);
  const problemText = useIdentityProblemText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPhoneSignInOptions()
      .then((options) => {
        if (!options.available) {
          setSmsAvailable(false);
          setStep((s) => (s === 'phone' ? 'password' : s));
        }
      })
      .catch(() => undefined);
  }, []);

  const enter = (result: Pick<LoginResponse, 'accessToken' | 'refreshToken' | 'user'>) => {
    if (!allowedIn(PORTAL, result.user.userType)) {
      api.post('/auth/logout', undefined, { headers: { Authorization: `Bearer ${result.accessToken}` } }).catch(() => undefined);
      setError(T.wrongPortal(portalHost(mainPortalOf(result.user.userType))));
      return;
    }
    setUser(result.user);
    setTokens(result.accessToken, result.refreshToken);
    router.push(homeIn(PORTAL, result.user.userType));
  };

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (err) {
      setError(errorText(err, T.errGeneric));
    } finally {
      setBusy(false);
    }
  };

  const checkedPhone = () => {
    if (!phone.trim()) {
      setError(T.errPhoneMissing);
      return null;
    }
    const normalized = normalizeRwandaPhone(phone);
    if (!normalized) setError(T.errPhoneFormat);
    return normalized;
  };

  const sendCode = (event?: FormEvent) => {
    event?.preventDefault();
    const normalized = checkedPhone();
    if (!normalized) return;
    void run(async () => {
      setSent(await requestPhoneCode(normalized, 'sign_in'));
      setCode('');
      setStep('code');
    });
  };

  const verify = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError(T.errCodeFormat);
      return;
    }
    void run(async () => {
      const result = await verifyPhoneCode(normalizeRwandaPhone(phone)!, code);
      if (result.status === 'needs_registration') {
        setTicket({ token: result.registrationToken, phone: result.phoneNumber });
        setStep('register');
        return;
      }
      enter(result);
    });
  };

  const register = (event: FormEvent) => {
    event.preventDefault();
    if (!form.firstName.trim()) return setError(T.errFirstName);
    if (!form.lastName.trim()) return setError(T.errLastName);
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError(T.errEmail);
    if (form.password && form.password.length < 8) return setError(T.errPasswordShort);
    const problem = identityProblem(identity, todayInKigali());
    if (problem) return setError(problemText(problem));
    if (!consent) return setError(ti('errConsent'));
    if (!ticket) return;
    void run(async () => {
      try {
        const result = await registerWithPhone({
          registrationToken: ticket.token,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          dateOfBirth: identity.dateOfBirth,
          sex: identity.sex as PhoneRegisterRequest['sex'],
          idType: identity.idType as PhoneRegisterRequest['idType'],
          idNumber: identity.idNumber.trim(),
          dataUseConsent: { accepted: true, version: DATA_USE_CONSENT_VERSION },
          ...(form.email.trim() ? { email: form.email.trim() } : {}),
          ...(form.password ? { password: form.password } : {}),
        });
        enter(result);
      } catch (err) {
        if ((err as { response?: { status?: number } })?.response?.status === 401) {
          setStep('phone');
          throw new Error(T.registerExpired);
        }
        throw err;
      }
    });
  };

  const signInWithPassword = (event: FormEvent) => {
    event.preventDefault();
    const normalized = checkedPhone();
    if (!normalized || !password) return;
    void run(async () => enter(await loginWithPhone(normalized, password)));
  };

  const phoneInput = (
    <div>
      <label className={label} htmlFor="phone">{T.phoneLabel}</label>
      <input
        id="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder={T.phonePlaceholder}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className={authInputClass}
      />
    </div>
  );

  const errorBox = error ? <Notice tone="error">{error}</Notice> : null;
  const link = 'text-sm font-medium text-brand-700 hover:underline';

  if (step === 'code') {
    return (
      <form onSubmit={verify} className="space-y-4" noValidate>
        {sent ? <p className="text-sm text-slate-600">{T.codeSent(sent.sentTo, sent.expiresInMinutes)}</p> : null}
        <div>
          <label className={label} htmlFor="code">{T.codeLabel}</label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className={`${authInputClass} tracking-[0.4em]`}
          />
        </div>
        {errorBox}
        <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? T.checking : T.continue}</Button>
        <div className="flex justify-between">
          <button type="button" className={link} onClick={() => sendCode()}>{T.newCode}</button>
          <button type="button" className={link} onClick={() => { setStep('phone'); setError(null); }}>{T.changeNumber}</button>
        </div>
      </form>
    );
  }

  if (step === 'register') {
    const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
    return (
      <form onSubmit={register} className="space-y-4" noValidate>
        <div>
          <p className="font-semibold text-slate-900">{T.registerTitle}</p>
          <p className="text-sm text-slate-600">{T.registerIntro(ticket?.phone ?? '')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="firstName">{T.firstName}</label>
            <input id="firstName" autoComplete="given-name" value={form.firstName} onChange={set('firstName')} className={authInputClass} />
          </div>
          <div>
            <label className={label} htmlFor="lastName">{T.lastName}</label>
            <input id="lastName" autoComplete="family-name" value={form.lastName} onChange={set('lastName')} className={authInputClass} />
          </div>
        </div>
        <div>
          <label className={label} htmlFor="email">{T.emailOptional}</label>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} className={authInputClass} />
        </div>
        <div>
          <label className={label} htmlFor="newPassword">{T.passwordOptional}</label>
          <input id="newPassword" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} className={authInputClass} />
          <p className="mt-1 text-xs text-slate-500">{T.passwordOptionalHint}</p>
        </div>
        <IdentityFields value={identity} onChange={setIdentity} idPrefix="phone-reg" />
        {identityProblem(identity, todayInKigali()) === 'under16' ? <Notice tone="warning">{ti('under16')}</Notice> : null}
        <DataUseConsentBox checked={consent} onChange={setConsent} idPrefix="phone-reg" />
        {errorBox}
        <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? T.creating : T.createAccount}</Button>
      </form>
    );
  }

  if (step === 'password') {
    return (
      <form onSubmit={signInWithPassword} className="space-y-4" noValidate>
        {!smsAvailable ? <Notice tone="info">{T.smsUnavailable}</Notice> : null}
        {phoneInput}
        <div>
          <label className={label} htmlFor="password">{T.passwordLabel}</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={authInputClass} />
        </div>
        {errorBox}
        <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? T.signingIn : T.signIn}</Button>
        {smsAvailable ? (
          <button type="button" className={link} onClick={() => { setStep('phone'); setError(null); }}>{T.useCode}</button>
        ) : null}
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} className="space-y-4" noValidate>
      <p className="text-sm text-slate-600">{T.intro}</p>
      {phoneInput}
      {errorBox}
      <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? T.sending : T.sendCode}</Button>
      <button type="button" className={link} onClick={() => { setStep('password'); setError(null); }}>{T.usePassword}</button>
    </form>
  );
}
