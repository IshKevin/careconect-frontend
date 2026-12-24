'use client';

import { MyDataLink } from '@/components/patient/MyDataLink';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { DataTable, Empty, ErrorState, Loading, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useConsentHistory, useConsents, useSetConsent } from '@/hooks/usePatientHealth';
import type { ConsentState } from '@/types/patient-health';
import { useI18n, useT } from '@/i18n/I18nProvider';
import { formatDateTime } from '@/i18n/format';
import text from '@/i18n/messages/privacy';
import common from '@/i18n/messages/common';

// PA06 (PF15/PF16): each purpose is a separate choice. Every change is stored, so the history below
// shows exactly what was agreed and when. The server enforces the choices (for example, no video
// call without the video consultation agreement). Titles and descriptions come from the server.

const when = (value: string | null) => (value ? formatDateTime(value) : '—');

export default function ConsentsPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { data: consents, isLoading, error, refetch } = useConsents();
  const { data: history, isLoading: historyLoading, error: historyError, refetch: refetchHistory } = useConsentHistory();
  const setConsent = useSetConsent();
  const titles = Object.fromEntries((consents ?? []).map((c) => [c.purpose, c.title]));

  const toggle = async (consent: ConsentState, on: boolean) => {
    try {
      await setConsent.mutateAsync({ purpose: consent.purpose, decision: on ? 'granted' : 'withdrawn' });
      toast.success(on ? t('agreedToast', { title: consent.title }) : t('withdrawnToast', { title: consent.title }));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('consentsTitle')} description={t('consentsDescription')} />
      <MyDataLink />

      <Section title={t('yourChoices')} description={t('yourChoicesHint')}>
        {isLoading ? (
          <Loading rows={4} />
        ) : error && !consents ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !consents?.length ? (
          <Empty icon={ShieldCheck}>{t('noChoices')}</Empty>
        ) : (
          <>
            {lang !== 'en' ? <p className="mb-3 text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
            <ul className="divide-y divide-border">
              {consents.map((c) => (
                <li key={c.purpose} className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0 max-w-2xl">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                      <span id={`consent-${c.purpose}`}>{c.title}</span>
                      {c.status === 'not_set' ? (
                        <StatusBadge value="not_set" label={t('notSet')} />
                      ) : (
                        <StatusBadge value={c.status === 'granted' ? 'active' : 'withdrawn'} label={c.status === 'granted' ? t('agreed') : t('withdrawn')} />
                      )}
                      {c.needsReview ? <StatusBadge value="pending" label={t('needsReview')} /> : null}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{c.description}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{c.enforced}</p>
                    {c.needsReview ? (
                      <p className="mt-1 text-xs text-amber-700">{t('wordingChanged', { agreed: c.agreedVersion, current: c.currentVersion })}</p>
                    ) : null}
                  </div>
                  {c.withdrawable ? (
                    <span className="flex min-h-11 items-center">
                      <Switch
                        checked={c.status === 'granted'}
                        disabled={setConsent.isPending}
                        onCheckedChange={(on) => toggle(c, on)}
                        aria-labelledby={`consent-${c.purpose}`}
                      />
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">{c.status === 'granted' ? t('readOn', { date: when(c.recordedAt) }) : t('readOnWelcome')}</span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>

      <Section title={t('history')} description={t('historyHint')} flush>
        {historyLoading ? (
          <div className="p-5"><Loading rows={3} /></div>
        ) : historyError && !history ? (
          <ErrorState error={historyError} onRetry={() => refetchHistory()} />
        ) : !history?.length ? (
          <Empty icon={ShieldCheck}>{t('historyEmpty')}</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>{t('colWhen')}</th><th>{t('colPurpose')}</th><th>{t('colChoice')}</th><th>{t('colVersion')}</th></tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.consentId}>
                  <td className="whitespace-nowrap">{when(h.recordedAt)}</td>
                  <td>{titles[h.purpose] ?? h.purpose}</td>
                  <td>{h.status === 'granted' ? t('agreed') : t('withdrawn')}</td>
                  <td className="text-muted-foreground">{h.policyVersion}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
