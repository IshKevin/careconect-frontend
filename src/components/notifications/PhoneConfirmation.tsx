'use client';

import { useState } from 'react';
import { CheckCircle2, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Notice, Section, errorText } from '@/components/dashboard/common';
import { useConfirmPhone, useNotificationPreferences, useStartPhoneVerification } from '@/hooks/useNotifications';
import type { ChannelAvailability } from '@/types/notifications';

// NT02/NT03: confirm the phone number on the profile with a 6-digit code sent by text message.

const status = (error: unknown) => (error as { response?: { status?: number } })?.response?.status;

const problem = (error: unknown, fallback: string) =>
  status(error) === 429 ? 'Too many tries. Wait 15 minutes, then try again.' : errorText(error, fallback);

export default function PhoneConfirmation({ sms }: { sms: ChannelAvailability }) {
  const prefs = useNotificationPreferences();
  const start = useStartPhoneVerification();
  const confirm = useConfirmPhone();
  const [sentTo, setSentTo] = useState<{ to: string; minutes: number } | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const send = async () => {
    setError(null);
    try {
      const r = await start.mutateAsync();
      setSentTo({ to: r.sentTo, minutes: r.expiresInMinutes });
      setCode('');
    } catch (err) {
      setError(problem(err, 'The code could not be sent. Try again later.'));
      // Already confirmed elsewhere: show the current state.
      if (status(err) === 409) prefs.refetch();
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code.');
    try {
      await confirm.mutateAsync(code);
      setDone(true);
      setSentTo(null);
      setCode('');
    } catch (err) {
      setError(problem(err, 'The code could not be checked. Try again.'));
    }
  };

  if (sms.available || done) {
    return (
      <Section title="Phone number">
        <p className="flex items-center gap-2 text-sm text-slate-700">
          <CheckCircle2 className="size-4 text-emerald-600" aria-hidden /> Your phone number is confirmed.
        </p>
      </Section>
    );
  }

  return (
    <Section
      title="Confirm your phone number"
      description="We send a 6-digit code to the phone number on your profile. Once it is confirmed, you can get text messages."
    >
      <div className="space-y-4">
        {sms.reason ? <p className="text-sm text-muted-foreground">{sms.reason}.</p> : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
        {!sentTo ? (
          <Button onClick={send} disabled={start.isPending}>
            <Smartphone /> {start.isPending ? 'Sending…' : 'Send code'}
          </Button>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <Notice tone="info">
              We sent a code to {sentTo.to}. It works for {sentTo.minutes} minutes.
            </Notice>
            <div className="flex flex-wrap items-end gap-2">
              <label className="space-y-1 text-sm">
                <span className="block font-medium text-slate-900">Code</span>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  className="w-36 tracking-widest"
                  aria-invalid={Boolean(error)}
                />
              </label>
              <Button type="submit" disabled={confirm.isPending || code.length !== 6}>
                {confirm.isPending ? 'Checking…' : 'Confirm'}
              </Button>
              <Button type="button" variant="outline" onClick={send} disabled={start.isPending}>
                Send a new code
              </Button>
            </div>
          </form>
        )}
      </div>
    </Section>
  );
}
