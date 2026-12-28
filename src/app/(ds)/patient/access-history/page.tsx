'use client';

import { Eye } from 'lucide-react';
import { DataTable, Empty, ErrorState, Loading, Notice, PageHeader, Section } from '@/components/dashboard/common';
import { useAccessHistory } from '@/hooks/usePatientHealth';
import { useI18n, useT } from '@/i18n/I18nProvider';
import { formatDateTime } from '@/i18n/format';
import text from '@/i18n/messages/privacy';
import common from '@/i18n/messages/common';

// PA07: every time someone other than you opened or changed your health record, including
// attempts that were refused. "Who" and "what" are written by the server and shown as they come.

const ROLE_KEY: Record<string, keyof typeof text.en> = {
  doctor: 'roleDoctor',
  nurse: 'roleNurse',
  staff: 'roleStaff',
  admin: 'roleAdmin',
  super_admin: 'roleAdmin',
  sponsor: 'roleFormerPayer',
  patient: 'rolePatient',
  unknown: 'roleUnknown',
};

export default function AccessHistoryPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { data, isLoading, error, refetch } = useAccessHistory();

  return (
    <div className="space-y-6">
      <PageHeader title={t('accessTitle')} description={t('accessDescription')} />
      <Notice tone="info">{t('accessUnexpected')}</Notice>
      <Section title={t('accessLog')} description={t('accessLogHint')} flush>
        {isLoading ? (
          <div className="p-5"><Loading rows={4} /></div>
        ) : error && !data ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <Empty icon={Eye}>{t('accessEmpty')}</Empty>
        ) : (
          <>
            {lang !== 'en' ? <p className="px-5 pt-4 text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
            <DataTable>
              <thead>
                <tr><th>{t('colWhen')}</th><th>{t('colWho')}</th><th>{t('colWhat')}</th><th>{t('colResult')}</th></tr>
              </thead>
              <tbody>
                {data.map((e) => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap">{formatDateTime(e.at)}</td>
                    <td>
                      <span className="font-medium text-slate-900">{e.who}</span>
                      <span className="block text-xs text-muted-foreground">{ROLE_KEY[e.role] ? t(ROLE_KEY[e.role]) : e.role.replace(/_/g, ' ')}</span>
                    </td>
                    <td>{e.what}</td>
                    <td className={e.outcome === 'refused' ? 'font-medium text-rose-700' : e.outcome === 'allowed' ? 'text-emerald-700' : 'text-amber-700'}>
                      {e.outcome === 'allowed' ? t('outcomeAllowed') : e.outcome === 'refused' ? t('outcomeRefused') : t('outcomeInProgress')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          </>
        )}
      </Section>
    </div>
  );
}
