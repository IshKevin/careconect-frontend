'use client';

import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { HandHeart } from 'lucide-react';
import { StatusBadge, Empty, ErrorState, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useAuthHooks } from '@/hooks/useAuth';
import { useSponsorLinks, useUpdateSponsorLink } from '@/hooks/useDashboards';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/patientSponsors';

type Key = keyof typeof text.en;
const RELATIONSHIP_TEXT: Record<string, Key> = {
  parent: 'relParent',
  child: 'relChild',
  spouse: 'relSpouse',
  sibling: 'relSibling',
  guardian: 'relGuardian',
  other: 'relOther',
};

export default function PatientSponsorsPage() {
  const { user } = useAuthHooks();
  const t = useT(text);
  const { data: links, isLoading, error, refetch } = useSponsorLinks();
  const updateLink = useUpdateSponsorLink();

  // Only links where this account is the patient. Sponsors see their own links on /sponsor/links.
  const mine = (links ?? []).filter((l) => l.patientUserId === user?.userId);

  const act = async (linkId: string, body: { status?: 'active' | 'revoked'; medicalAccessGranted?: boolean }, done: string) => {
    try {
      await updateLink.mutateAsync({ linkId, body });
      toast.success(done);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
      />

      <Notice>{t('privacyNotice')}</Notice>

      <Section title={t('sectionTitle')} flush>
        {isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : error ? (
          <ErrorState error={error} message={errorText(error, t('loadFailed'))} onRetry={() => refetch()} />
        ) : mine.length === 0 ? (
          <Empty icon={HandHeart}>{t('empty')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {mine.map((l) => (
              <li key={l.linkId} className="space-y-3 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700" aria-hidden>
                      {(l.sponsorName ?? 'S').charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{l.sponsorName ?? t('sponsor')}</p>
                      <p className="text-xs text-muted-foreground">
                        {[
                          RELATIONSHIP_TEXT[l.relationship] ? t(RELATIONSHIP_TEXT[l.relationship]) : l.relationship,
                          t('requestedOn', { date: formatDate(l.requestedAt) }),
                          l.approvedAt ? t('approvedOn', { date: formatDate(l.approvedAt) }) : null,
                        ].filter(Boolean).join(' · ')}
                      </p>
                      {l.sponsorVerification ? (
                        <p className="text-xs text-slate-700">
                          {l.sponsorVerification === 'verified' ? t('verified') : t('notVerified')}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <StatusBadge value={l.status} />
                </div>

                {l.status === 'pending' ? (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="h-11" disabled={updateLink.isPending} onClick={() => act(l.linkId, { status: 'active' }, t('approved'))}>
                      {t('approve')}
                    </Button>
                    <Button size="sm" variant="outline" className="h-11" disabled={updateLink.isPending} onClick={() => act(l.linkId, { status: 'revoked' }, t('declined'))}>
                      {t('decline')}
                    </Button>
                  </div>
                ) : null}

                {l.status === 'active' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {l.medicalAccessGranted ? (
                      <Button size="sm" variant="outline" className="h-11" disabled={updateLink.isPending} onClick={() => act(l.linkId, { medicalAccessGranted: false }, t('accessWithdrawn'))}>
                        {t('withdrawAccess')}
                      </Button>
                    ) : (
                      <Button size="sm" className="h-11" disabled={updateLink.isPending} onClick={() => act(l.linkId, { medicalAccessGranted: true }, t('accessGranted'))}>
                        {t('allowAccess')}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="h-11" disabled={updateLink.isPending} onClick={() => act(l.linkId, { status: 'revoked' }, t('linkEnded'))}>
                      {t('endLink')}
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      {!l.medicalAccessGranted
                        ? t('cannotSee')
                        : l.medicalAccessEffective === false
                          ? t('allowedNotVerified')
                          : t('canSee')}
                    </span>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
