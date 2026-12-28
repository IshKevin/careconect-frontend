'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Activity, ClipboardList, FileHeart, HeartPulse, IdCard, NotebookPen, ShieldAlert, Smile, Video, ChevronRight } from 'lucide-react';
import { Empty, ErrorState, Loading, PageHeader, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { ReadOnlyRecordNotice } from '@/components/patient/ReadOnlyRecordNotice';
import { ID_TYPE_KEY, SEX_KEY } from '@/components/identity/IdentityFields';
import { myFile, type FileConsultation, type FileTimelineItem } from '@/lib/api/emr';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/myFile';
import identityText from '@/i18n/messages/identity';

// EMR-2 for the patient: one file with identification and every consultation, care and treatment, newest
// first; the history the doctor recorded; and, kept apart, what the patient reported themselves.
// View only (ACC-6): nothing here changes the record.

type Key = keyof typeof text.en;

const STATUS_KEY: Record<FileConsultation['status'], Key> = { signed: 'statusSigned', draft: 'statusInProgress', awaiting_results: 'statusAwaitingResults' };
const KIND_KEY: Record<FileTimelineItem['kind'], Key> = {
  consultation: 'kindConsultation',
  prescription: 'kindPrescription',
  referral: 'kindReferral',
  lab_order: 'kindLabOrder',
  care_plan: 'kindCarePlan',
  consultation_addition: 'kindAddition',
};
const HISTORY_KEY: Record<string, Key> = {
  allergy: 'histAllergy',
  medical: 'histMedical',
  surgical: 'histSurgical',
  sexual: 'histSexual',
  medication: 'histMedication',
  other: 'histOther',
};

export default function MyFilePage() {
  const t = useT(text);
  const ti = useT(identityText);
  const file = useQuery({ queryKey: ['emr', 'me', 'file'], queryFn: myFile });

  if (file.isLoading) return <Loading rows={6} />;
  if (file.error || !file.data) return <ErrorState message={errorText(file.error, t('loadFailed'))} onRetry={() => file.refetch()} />;
  const f = file.data;
  const id = f.identification;
  const reported = f.patientReported;
  const activeHistory = f.history.items.filter((i) => i.status !== 'entered_in_error');

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />

      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-emerald-600 p-5 text-white shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xl font-semibold">{id.name}</p>
            <p className="text-sm text-white/85">
              {[
                id.age != null ? t('ageYears', { age: id.age }) : null,
                id.sex && SEX_KEY[id.sex] ? ti(SEX_KEY[id.sex]) : null,
                id.dateOfBirth ? t('bornOn', { date: formatDate(id.dateOfBirth) }) : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <p className="mt-1 text-xs text-white/80">
              {id.medicalRecordNumber ? t('recordNumber', { number: id.medicalRecordNumber }) : null}
              {id.idDocument ? ` · ${ti(ID_TYPE_KEY[id.idDocument.type] ?? 'idNational')} ••••${id.idDocument.last4}` : null}
            </p>
          </div>
          <Link href="/patient/identity" className="inline-flex h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-medium hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <IdCard className="size-4" aria-hidden /> {t('myIdentification')}
          </Link>
        </div>
      </section>

      <ReadOnlyRecordNotice showLink={false} />

      <Section title={t('consultations')} description={t('consultationsHint')} flush>
        {f.consultations.length === 0 ? (
          <Empty icon={NotebookPen}>{t('noConsultations')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {f.consultations.map((c) => {
              const openable = c.readable && c.status === 'signed';
              const inner = (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">{c.date ? formatDate(c.date) : formatDate(c.createdAt)}</p>
                      <StatusBadge value={c.status === 'signed' ? 'completed' : 'pending'} label={t(STATUS_KEY[c.status])} />
                      {c.additions > 0 ? <span className="text-xs text-muted-foreground">{t('additionsCount', { count: c.additions })}</span> : null}
                    </div>
                    <p className="text-sm text-muted-foreground">{[c.doctorName ? t('withDoctor', { name: c.doctorName }) : null, c.specialty].filter(Boolean).join(' · ')}</p>
                    {c.readable && c.chiefComplaints?.length ? (
                      <p className="text-sm text-foreground">{t('complaints', { list: c.chiefComplaints.map((x) => x.complaint).join(', ') })}</p>
                    ) : null}
                    {c.readable && c.finalDiagnoses?.length ? <p className="text-sm text-foreground">{t('diagnoses', { list: c.finalDiagnoses.join(', ') })}</p> : null}
                    {!c.readable ? <p className="text-xs text-muted-foreground">{t('notReadableYet')}</p> : null}
                  </div>
                  {openable ? <ChevronRight className="mt-1 size-5 shrink-0 text-muted-foreground" aria-hidden /> : null}
                </div>
              );
              return (
                <li key={c.consultationId}>
                  {openable ? (
                    <Link href={`/patient/file/${c.consultationId}`} className="block px-5 py-4 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      {inner}
                    </Link>
                  ) : (
                    <div className="px-5 py-4">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title={t('careAndTreatment')} flush>
        {f.timeline.length === 0 ? (
          <Empty icon={ClipboardList}>{t('noTimeline')}</Empty>
        ) : (
          <ol className="divide-y divide-border">
            {f.timeline.map((item) => (
              <li key={`${item.kind}-${item.id}`} className="flex items-start gap-3 px-5 py-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500" aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {t(KIND_KEY[item.kind] ?? 'kindConsultation')}
                    {item.title ? <span className="font-normal text-muted-foreground"> · {item.title}</span> : null}
                  </p>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {formatDate(item.at)}
                    {item.status ? <StatusBadge value={item.status} /> : null}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Section>

      <Section title={t('history')} description={t('historyHint')}>
        <p className="mb-3 flex items-center gap-2 text-sm">
          <ShieldAlert className="size-4 text-rose-500" aria-hidden />
          <span className="font-medium">{t('allergies')}</span>
          <span className="text-muted-foreground">
            {f.history.allergyStatus === 'none_known'
              ? t('allergyNoneKnown')
              : f.history.allergyStatus === 'recorded'
                ? t('allergyRecorded')
                : t('allergyNotAsked')}
            {f.history.allergyStatusRecordedAt ? ` · ${formatDate(f.history.allergyStatusRecordedAt)}` : ''}
          </span>
        </p>
        {activeHistory.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('noHistory')}</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {activeHistory.map((h) => (
              <li key={h.itemId} className="rounded-xl border border-border p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t(HISTORY_KEY[h.type] ?? 'histOther')}</p>
                <p className="text-sm text-foreground">{h.detail}</p>
                <p className="text-xs text-muted-foreground">
                  {h.status === 'resolved' ? t('histResolved') : t('histActive')}
                  {h.lastConfirmedAt ? ` · ${t('confirmedOn', { date: formatDate(h.lastConfirmedAt) })}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
        {f.history.sexualHistoryHidden > 0 ? <p className="mt-3 text-xs text-muted-foreground">{t('privateHidden', { count: f.history.sexualHistoryHidden })}</p> : null}
        <p className="mt-3 text-xs text-muted-foreground">
          <Link href="/patient/medical-history" className="underline underline-offset-2">{t('olderRecords')}</Link>
        </p>
      </Section>

      <Section title={t('reportedByYou')} description={t('reportedByYouHint')}>
        {reported ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Activity, label: t('repMeasurements'), count: reported.measurements.length, href: '/patient/measurements' },
              { icon: FileHeart, label: t('repSymptoms'), count: reported.symptomCheckins.length, href: '/patient/symptoms' },
              { icon: HeartPulse, label: t('repIsano'), count: reported.isanoSessions.length, href: '/patient/isano' },
              { icon: Video, label: t('repScreening'), count: reported.screeningVisits.length, href: '/patient/screening' },
              { icon: Smile, label: t('repWellbeing'), count: reported.wellbeingCheckins.length, href: null },
            ].map(({ icon: Icon, label, count, href }) => {
              const card = (
                <div className="flex items-center gap-3 rounded-xl border border-border bg-violet-50/40 p-3 dark:bg-violet-950/20">
                  <span className="grid size-10 place-items-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-200"><Icon className="size-5" aria-hidden /></span>
                  <div>
                    <p className="text-2xl font-semibold tabular-nums text-foreground">{count}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                </div>
              );
              return <li key={label}>{href ? <Link href={href} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{card}</Link> : card}</li>;
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t('noReported')}</p>
        )}
      </Section>
    </div>
  );
}
