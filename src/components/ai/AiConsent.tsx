'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Switch } from '@/components/ui/switch';
import { errorText } from '@/components/dashboard/common';
import { useConsents, useSetConsent } from '@/hooks/usePatientHealth';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/aiHub';

/** The patient's ai_assistance consent, in plain words, with a switch to change it (PA06, server-enforced). */
export function AiConsentCard({ className, compact = false }: { className?: string; compact?: boolean }) {
  const t = useT(text);
  const qc = useQueryClient();
  const { data: consents, isLoading } = useConsents();
  const setConsent = useSetConsent();
  const ai = consents?.find((c) => c.purpose === 'ai_assistance');
  const on = ai?.status === 'granted';
  const status = !ai || ai.status === 'not_set' ? 'never' : on ? 'granted' : 'withdrawn';

  const change = async (next: boolean) => {
    try {
      await setConsent.mutateAsync({ purpose: 'ai_assistance', decision: next ? 'granted' : 'withdrawn' });
      qc.invalidateQueries({ queryKey: ['ai-data'] });
      toast.success(t('consentSaved'));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <section
      aria-labelledby="ai-consent-title"
      className={cn('rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)]', className)}
    >
      <div className="flex flex-wrap items-start gap-4">
        <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', on ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500')}>
          <ShieldCheck className="size-5" aria-hidden />
        </span>
        <div className="min-w-[12rem] flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t('consentTitle')}</p>
          <h3 id="ai-consent-title" className="mt-0.5 flex flex-wrap items-center gap-2 text-base font-semibold text-foreground">
            {status === 'granted' ? t('consentOn') : status === 'withdrawn' ? t('consentOff') : t('consentNever')}
          </h3>
          {!compact ? <p className="mt-1 text-sm text-muted-foreground">{on ? t('consentOnText') : t('consentOffText')}</p> : null}
          <Link href="/patient/consents" className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-brand-700 underline-offset-4 hover:underline">
            {t('consentMore')}
          </Link>
        </div>
        {isLoading ? null : ai && !ai.withdrawable ? (
          <p className="text-xs text-muted-foreground">{t('consentNotWithdrawable')}</p>
        ) : (
          <label className="flex min-h-11 w-full items-center justify-between gap-3 rounded-full bg-muted px-4 text-sm font-medium text-foreground sm:w-auto">
            <span id="ai-consent-switch">{t('consentSwitch')}</span>
            <Switch checked={on} disabled={setConsent.isPending || !ai} onCheckedChange={change} aria-labelledby="ai-consent-switch" />
          </label>
        )}
      </div>
    </section>
  );
}
