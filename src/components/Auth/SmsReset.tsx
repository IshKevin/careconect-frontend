'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { authInputClass } from '@/components/Auth/AuthShell';
import { usePhoneAuthText } from '@/features/phone-auth/strings';
import { normalizeRwandaPhone, requestPhoneCode, resetPasswordWithCode } from '@/lib/api/phone-auth';
import type { PhoneCodeRequested } from '@/contracts/generated/auth-identity/auth-identity.v1';

// PF04: account recovery by SMS. The answer to "send a code" is the same for every number; the
// new password ends every session, like the email reset.
const label = 'mb-1.5 block text-sm font-medium text-slate-700';

export function SmsReset() {
  const T = usePhoneAuthText();
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState<PhoneCodeRequested | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const send = (event?: FormEvent) => {
    event?.preventDefault();
    if (!phone.trim()) return setError(T.errPhoneMissing);
    const normalized = normalizeRwandaPhone(phone);
    if (!normalized) return setError(T.errPhoneFormat);
    void run(async () => setSent(await requestPhoneCode(normalized, 'reset')));
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) return setError(T.errCodeFormat);
    if (password.length < 8) return setError(T.errPasswordShort);
    if (password !== confirm) return setError(T.errPasswordMismatch);
    void run(async () => {
      await resetPasswordWithCode({ phoneNumber: normalizeRwandaPhone(phone)!, code, newPassword: password, confirmPassword: confirm });
      setDone(true);
    });
  };

  if (done) {
    return (
      <div className="space-y-4">
        <Notice tone="success">{T.resetDone}</Notice>
        <Button asChild size="lg" className="w-full"><Link href="/login">{T.goToSignIn}</Link></Button>
      </div>
    );
  }

  if (!sent) {
    return (
      <form onSubmit={send} className="space-y-4" noValidate>
        <p className="text-sm text-slate-600">{T.resetIntro}</p>
        <div>
          <label className={label} htmlFor="phone">{T.phoneLabel}</label>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={T.phonePlaceholder} value={phone} onChange={(e) => setPhone(e.target.value)} className={authInputClass} />
        </div>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? T.sending : T.sendCode}</Button>
      </form>
    );
  }

  return (
    <form onSubmit={save} className="space-y-4" noValidate>
      <p className="text-sm text-slate-600">{T.codeSent(sent.sentTo, sent.expiresInMinutes)}</p>
      <div>
        <label className={label} htmlFor="code">{T.codeLabel}</label>
        <input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} className={authInputClass} />
      </div>
      <div>
        <label className={label} htmlFor="newPassword">{T.newPassword}</label>
        <input id="newPassword" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={authInputClass} />
      </div>
      <div>
        <label className={label} htmlFor="confirmPassword">{T.confirmPassword}</label>
        <input id="confirmPassword" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={authInputClass} />
      </div>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button type="submit" size="lg" disabled={busy} className="w-full">{T.resetSave}</Button>
      <button type="button" className="text-sm font-medium text-brand-700 hover:underline" onClick={() => send()}>{T.newCode}</button>
    </form>
  );
}
