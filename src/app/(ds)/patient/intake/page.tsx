'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ChevronRight, MessageSquareText, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useIntakes, useStartIntake } from '@/hooks/useIntake';
import { useConsents } from '@/hooks/usePatientHealth';
import { useT } from '@/i18n/I18nProvider';
import { formatDateTime } from '@/i18n/format';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/intake';
import { AiChip } from '@/components/ai/AiChip';
import { useEmergencyNumber } from '@/hooks/useEmergency';

// Section 6.2: the patient describes a concern, then answers questions from an approved list.
// The answers go to the doctor. IsanoMed does not diagnose.

const MAX = 2000;

export default function IntakeListPage() {
  const t = useT(text);
  const tc = useT(common);
  const router = useRouter();
  const { data: intakes, isLoading, error, refetch } = useIntakes();
  const { data: consents } = useConsents();
  const start = useStartIntake();
  const { number } = useEmergencyNumber();
  const [concern, setConcern] = useState('');
  const [concernError, setConcernError] = useState<string | null>(null);
  const aiConsent = consents?.find((c) => c.purpose === 'ai_assistance')?.status === 'granted';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concern.trim()) return setConcernError(t('errConcern'));
    setConcernError(null);
    try {
      const intake = await start.mutateAsync({ concern: concern.trim() });
      router.push(`/patient/intake/${intake.intakeId}`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />

      <Notice tone="error">
        <p className="font-semibold">{t('notEmergencyTitle')}</p>
        <p className="mt-1">{t('notEmergencyText')}</p>
        <Button asChild variant="destructive" className="mt-2 h-11"><a href={`tel:${number}`}><Phone className="size-4" aria-hidden /> {tc('callEmergency')}</a></Button>
      </Notice>

      <Section title={t('whatProblem')}>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="concern" className="font-medium text-slate-700">{t('inYourWords')}</label>
            <textarea
              id="concern"
              className="min-h-32 rounded-2xl border border-input bg-card px-4 py-3 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={MAX}
              placeholder={t('concernPlaceholder')}
              value={concern}
              onChange={(e) => { setConcern(e.target.value); if (concernError) setConcernError(null); }}
              aria-invalid={!!concernError}
              aria-describedby={concernError ? 'concern-error concern-count' : 'concern-count'}
            />
            {concernError ? <p id="concern-error" role="alert" className="text-xs font-medium text-rose-700">{concernError}</p> : null}
            <span id="concern-count" className="text-xs text-muted-foreground">{t('charCount', { count: concern.length, max: MAX })}</span>
          </div>
          <div className="flex flex-wrap items-start gap-2 rounded-2xl bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
            {aiConsent ? <AiChip short /> : null}
            <p className="min-w-0 flex-1">
              {aiConsent ? t('aiOn') : t('aiOff')}{' '}
              <Link href="/patient/consents" className="font-medium text-brand-700 underline">{t('changeConsent')}</Link>
            </p>
          </div>
          <Button type="submit" className="h-11" disabled={start.isPending}>{start.isPending ? t('starting') : tc('continue')}</Button>
        </form>
      </Section>

      <Section title={t('earlier')}>
        {isLoading ? (
          <Loading rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !intakes?.length ? (
          <Empty icon={MessageSquareText}>{t('emptyEarlier')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {intakes.map((i) => (
              <li key={i.intakeId}>
                <Link
                  href={`/patient/intake/${i.intakeId}`}
                  className="flex min-h-11 items-center gap-3 rounded-lg py-3 text-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{i.concern}</p>
                    <p className="text-muted-foreground">{formatDateTime(i.createdAt)}</p>
                  </div>
                  <StatusBadge value={i.status} />
                  <ChevronRight className="size-4 text-slate-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
