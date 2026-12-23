'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link2, Send, UserRound } from 'lucide-react';
import { StatusBadge, Empty, ErrorState, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { cn } from '@/lib/utils';
import { useRequestSponsorLink, useSponsorLinks, useUpdateSponsorLink } from '@/hooks/useDashboards';
import type { SponsorRelationship } from '@/types/sponsor';
import { SPONSOR_STATUS_TEXT } from '@/types/coordination';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/sponsor';

type Key = keyof typeof text.en;

const RELATIONSHIPS: SponsorRelationship[] = ['parent', 'child', 'spouse', 'sibling', 'guardian', 'other'];
const RELATIONSHIP_TEXT: Record<SponsorRelationship, Key> = {
  parent: 'relParent',
  child: 'relChild',
  spouse: 'relSpouse',
  sibling: 'relSibling',
  guardian: 'relGuardian',
  other: 'relOther',
};
const SPONSOR_STATUS_KEY: Record<string, Key> = {
  unverified: 'spStatusUnverified',
  pending: 'spStatusPending',
  verified: 'spStatusVerified',
  rejected: 'spStatusRejected',
  suspended: 'spStatusSuspended',
};

export default function SponsorLinksPage() {
  const t = useT(text);
  const { data: links, isLoading, error, refetch } = useSponsorLinks();
  const requestLink = useRequestSponsorLink();
  const updateLink = useUpdateSponsorLink();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [relationship, setRelationship] = useState<SponsorRelationship>('parent');
  const [message, setMessage] = useState<string | null>(null);
  const relationshipLabel = (r: string) => (r in RELATIONSHIP_TEXT ? t(RELATIONSHIP_TEXT[r as SponsorRelationship]) : r);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError(t('emailInvalid'));
      return;
    }
    setEmailError(null);
    try {
      await requestLink.mutateAsync({ patientEmail: email.trim(), relationship });
      // The server always answers with the same neutral sentence (it never says whether the account exists).
      setMessage(t('requestSentGeneric'));
      setEmail('');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const withdraw = async (linkId: string, name: string) => {
    if (!window.confirm(t('endLinkConfirm', { name }))) return;
    try {
      await updateLink.mutateAsync({ linkId, body: { status: 'revoked' } });
      toast.success(t('linkEnded'));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const active = links?.filter((l) => l.status === 'active').length ?? 0;
  // Every link carries the same sponsor (this account), so the first one tells the verification state.
  const verification = links?.find((l) => l.sponsorVerification !== undefined)?.sponsorVerification;
  const pending = links?.filter((l) => l.status === 'pending').length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader title={t('linksTitle')} description={t('linksDescription')} />

      {verification && verification !== 'verified' ? (
        <Notice tone="warning">
          {t('verificationWarning', { status: SPONSOR_STATUS_KEY[verification] ? t(SPONSOR_STATUS_KEY[verification]) : SPONSOR_STATUS_TEXT[verification] })}{' '}
          <Link className="font-medium underline" href="/sponsor/profile">{t('checkVerification')}</Link>
        </Notice>
      ) : null}

      <Section title={t('linkPatient')} description={t('linkFormHint')}>
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-start">
          <div className="space-y-1.5">
            <Label htmlFor="patient-email" className="text-sm font-medium text-slate-700">{t('patientEmail')}</Label>
            <Input
              id="patient-email"
              className="h-11"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError(null);
              }}
              placeholder="patient@example.com"
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? 'patient-email-error' : undefined}
            />
            {emailError ? <p id="patient-email-error" role="alert" className="text-xs font-medium text-rose-700">{emailError}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="relationship" className="text-sm font-medium text-slate-700">{t('relationship')}</Label>
            <Select value={relationship} onValueChange={(v) => setRelationship(v as SponsorRelationship)}>
              <SelectTrigger id="relationship" className="h-11 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RELATIONSHIPS.map((r) => (
                  <SelectItem key={r} value={r} className="min-h-11">{t(RELATIONSHIP_TEXT[r])}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="h-11 sm:mt-[1.625rem]" disabled={requestLink.isPending}>
            <Send aria-hidden /> {requestLink.isPending ? t('sending') : t('sendRequest')}
          </Button>
        </form>
        {message ? <div className="mt-4"><Notice tone="success">{message}</Notice></div> : null}
      </Section>

      <Section title={t('yourLinks')} description={links && links.length > 0 ? t('linksSummary', { active, pending }) : undefined}>
        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorState error={error} message={errorText(error, t('linksLoadFailed'))} onRetry={() => refetch()} />
        ) : !links || links.length === 0 ? (
          <Empty icon={Link2}>{t('noLinks')}</Empty>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((l) => (
              <li
                key={l.linkId}
                className={cn(
                  'flex flex-col gap-3 rounded-xl border border-border p-4',
                  l.status === 'revoked' && 'bg-slate-50/70',
                )}
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700" aria-hidden>
                    <UserRound className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{l.patientName ?? t('patient')}</p>
                    <p className="text-xs text-muted-foreground">{relationshipLabel(l.relationship)}</p>
                  </div>
                  <StatusBadge value={l.status} />
                </div>
                {l.status === 'active' ? (
                  <p className="text-xs text-slate-700">
                    {l.medicalAccessEffective
                      ? t('canSeeMedical')
                      : l.medicalAccessGranted
                        ? t('allowedButNotVerified')
                        : t('noMedicalAccessPatientDecides')}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <p className="text-xs text-muted-foreground">{t('requestedOn', { date: formatDate(l.requestedAt) })}</p>
                  {l.status !== 'revoked' ? (
                    <Button variant="outline" size="sm" className="h-11" onClick={() => withdraw(l.linkId, l.patientName ?? t('thisPatient'))}>
                      {l.status === 'pending' ? t('withdraw') : t('endLink')}
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
