'use client';

import { useState } from 'react';
import { CheckCircle2, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Notice, Section, errorText } from '@/components/dashboard/common';
import { useConfirmPhone, useNotificationPreferences, useStartPhoneVerification } from '@/hooks/useNotifications';
import type { ChannelAvailability } from '@/types/notifications';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import text from '@/i18n/messages/notifications';
import common from '@/i18n/messages/common';

// NT02/NT03: confirm the phone number on the profile with a 6-digit code sent by text message.

const status = (error: unknown) => (error as { response?: { status?: number } })?.response?.status;

const problem = (error: unknown, fallback: string) =>
  status(error) === 429 ? translate(text, 'tooManyTries') : errorText(error, fallback);

export default function PhoneConfirmation({ sms }: { sms: ChannelAvailability }) {
  const t = useT(text);
  const tc = useT(common);
  const prefs = useNotificationPreferences();
  const start = useStartPhoneVerification();
  const confirm = useConfirmPhone();
  const [sentTo, setSentTo] = useState<{ to: string; minutes: number } | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const send = async () => {
    setError(null);
    setCodeError(null);
    try {
      const r = await start.mutateAsync();
      setSentTo({ to: r.sentTo, minutes: r.expiresInMinutes });
      setCode('');
    } catch (err) {
      setError(problem(err, t('codeNotSent')));
      // Already confirmed elsewhere: show the current state.
      if (status(err) === 409) prefs.refetch();
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) return setCodeError(t('codeInvalid'));
    setCodeError(null);
    try {
      await confirm.mutateAsync(code);
      setDone(true);
      setSentTo(null);
      setCode('');
    } catch (err) {
      setCodeError(problem(err, t('codeNotChecked')));
    }
  };

  if (sms.available || done) {
    return (
      <Section title={t('phoneTitle')}>
        <p className="flex items-center gap-2 text-sm text-slate-700">
          <CheckCircle2 className="size-4 text-emerald-600" aria-hidden /> {t('phoneConfirmed')}
        </p>
      </Section>
    );
  }

  return (
    <Section title={t('confirmPhoneTitle')} description={t('confirmPhoneHint')}>
      <div className="space-y-4">
        {/* The reason comes from the server as written there. */}
        {sms.reason ? <p className="text-sm text-muted-foreground">{sms.reason}.</p> : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
        {!sentTo ? (
          <Button className="h-11" onClick={send} disabled={start.isPending}>
            <Smartphone aria-hidden /> {start.isPending ? t('sending') : t('sendCode')}
          </Button>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-3">
            <Notice tone="info">{t('codeSent', { phone: sentTo.to, minutes: sentTo.minutes })}</Notice>
            <div className="flex flex-wrap items-end gap-2">
              <div className="space-y-1 text-sm">
                <label htmlFor="phone-code" className="block font-medium text-slate-900">{t('code')}</label>
                <Input
                  id="phone-code"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setCodeError(null);
                  }}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  className="h-11 w-36 tracking-widest"
                  aria-invalid={codeError ? true : undefined}
                  aria-describedby={codeError ? 'phone-code-error' : undefined}
                />
              </div>
              <Button type="submit" className="h-11" disabled={confirm.isPending || code.length !== 6}>
                {confirm.isPending ? t('checking') : tc('confirm')}
              </Button>
              <Button type="button" variant="outline" className="h-11" onClick={send} disabled={start.isPending}>
                {t('sendNewCode')}
              </Button>
            </div>
            {codeError ? <p id="phone-code-error" role="alert" className="text-sm font-medium text-rose-700">{codeError}</p> : null}
          </form>
        )}
      </div>
    </Section>
  );
}
