'use client';

import Link from 'next/link';
import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, BadgeCheck, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Loading, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { consultationFile, consultationRecord } from '@/lib/api/emr';
import { formatDateTime } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/myFile';

// EMR-4..7 for the patient: one signed consultation, exactly as the doctor signed it, then the dated
// additions. View only. Drafts are not shown to patients (the API refuses them).

type Key = keyof typeof text.en;
const EXAM_KEY: Record<string, Key> = {
  general: 'examGeneral', head_and_neck: 'examHeadNeck', eyes: 'examEyes', ears_nose_throat: 'examEnt', cardiovascular: 'examCardio',
  respiratory: 'examRespiratory', abdomen: 'examAbdomen', genitourinary: 'examGenitourinary', musculoskeletal: 'examMusculoskeletal',
  neurological: 'examNeurological', skin: 'examSkin', mental_state: 'examMentalState', other: 'examOther',
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid gap-1 border-b border-border py-2 last:border-0 sm:grid-cols-[12rem_1fr]">
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="text-sm text-foreground">{children}</dd>
  </div>
);

export default function ConsultationPage({ params }: { params: Promise<{ consultationId: string }> }) {
  const { consultationId } = use(params);
  const t = useT(text);
  const q = useQuery({ queryKey: ['emr', 'consultation', consultationId], queryFn: () => consultationRecord(consultationId) });

  const openFile = async (fileId: string) => {
    try {
      const blob = await consultationFile(consultationId, fileId);
      window.open(URL.createObjectURL(blob), '_blank', 'noopener');
    } catch (err) {
      toast.error(errorText(err, t('fileFailed')));
    }
  };

  if (q.isLoading) return <Loading rows={6} />;
  if (q.error || !q.data) return <ErrorState message={errorText(q.error, t('loadFailed'))} onRetry={() => q.refetch()} />;
  const c = q.data;
  const form = c.form;
  const v = form.vitals;
  const vitals = v
    ? [
        v.temperatureC != null ? t('vTemp', { value: v.temperatureC }) : null,
        v.systolicMmhg != null && v.diastolicMmhg != null ? t('vBp', { sys: v.systolicMmhg, dia: v.diastolicMmhg }) : null,
        v.pulsePerMin != null ? t('vPulse', { value: v.pulsePerMin }) : null,
        v.respiratoryRatePerMin != null ? t('vResp', { value: v.respiratoryRatePerMin }) : null,
        v.oxygenSaturationPct != null ? t('vSpo2', { value: v.oxygenSaturationPct }) : null,
        v.weightKg != null ? t('vWeight', { value: v.weightKg }) : null,
        v.heightCm != null ? t('vHeight', { value: v.heightCm }) : null,
      ].filter(Boolean)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('consultationOn', { date: formatDate(c.appointment?.date ?? c.createdAt ?? null) })}
        description={[c.doctor.name ? t('withDoctor', { name: c.doctor.name }) : null, c.doctor.specialty].filter(Boolean).join(' · ')}
        actions={
          <Button asChild variant="outline" className="h-11">
            <Link href="/patient/file"><ArrowLeft aria-hidden /> {t('backToFile')}</Link>
          </Button>
        }
      />

      <Section title={t('secComplaints')}>
        {form.chiefComplaints.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {form.chiefComplaints.map((cc, i) => <li key={i}>{cc.duration ? t('complaintFor', { complaint: cc.complaint, duration: cc.duration }) : cc.complaint}</li>)}
          </ul>
        ) : <p className="text-sm text-muted-foreground">{t('none')}</p>}
      </Section>

      <Section title={t('secExam')}>
        <dl>
          <Row label={t('vitals')}>{vitals.length ? vitals.join(' · ') : v?.notTakenReason ? t('notTaken', { reason: v.notTakenReason }) : t('none')}</Row>
          {form.examFindings.map((e, i) => (
            <Row key={i} label={t(EXAM_KEY[e.system] ?? 'examOther')}>{e.finding}</Row>
          ))}
          {form.examNotDoneReason ? <Row label={t('examination')}>{t('notDone', { reason: form.examNotDoneReason })}</Row> : null}
        </dl>
      </Section>

      <Section title={t('secDiagnoses')}>
        <dl>
          <Row label={t('probable')}>{form.probableDiagnoses.length ? form.probableDiagnoses.join(', ') : t('none')}</Row>
          <Row label={t('final')}>{form.finalDiagnoses.length ? form.finalDiagnoses.join(', ') : t('none')}</Row>
        </dl>
      </Section>

      {form.investigations.length ? (
        <Section title={t('secInvestigations')}>
          <ul className="divide-y divide-border">
            {form.investigations.map((inv) => (
              <li key={inv.investigationId} className="flex flex-wrap items-start justify-between gap-3 py-2">
                <div>
                  <p className="text-sm font-medium">{inv.name} <span className="text-xs font-normal text-muted-foreground">· {inv.type === 'lab' ? t('lab') : t('radiology')}</span></p>
                  <p className="text-sm text-foreground">{inv.result ?? t('resultPending')}</p>
                  <p className="text-xs text-muted-foreground">
                    {t('requestedOn', { date: formatDate(inv.requestedOn) })}
                    {inv.resultOn ? ` · ${t('resultOn', { date: formatDate(inv.resultOn) })}` : ''}
                  </p>
                </div>
                {inv.fileId ? (
                  <Button size="sm" variant="outline" className="h-11" onClick={() => openFile(inv.fileId!)}>
                    <Paperclip aria-hidden /> {t('openAttachment')}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title={t('secPlan')}>
        <dl>
          <Row label={t('treatment')}>{form.plan.treatment || t('none')}</Row>
          <Row label={t('advice')}>{form.plan.advice || t('none')}</Row>
          <Row label={t('followUp')}>{form.plan.followUpDate ? formatDate(form.plan.followUpDate) : t('none')}</Row>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          <Link href="/patient/prescriptions" className="underline underline-offset-2">{t('seePrescriptions')}</Link>
        </p>
      </Section>

      {c.signature ? (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
          <BadgeCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p>{t('signedBy', { name: c.signature.name, licence: c.signature.licenceNumber, date: formatDateTime(c.signature.signedAt) })}</p>
        </div>
      ) : null}

      {c.additions.length ? (
        <Section title={t('secAdditions')}>
          <ul className="space-y-3">
            {c.additions.map((a) => (
              <li key={a.additionId} className="rounded-xl border border-border p-3">
                <p className="whitespace-pre-wrap text-sm">{a.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t('addedBy', { name: a.authorName, date: formatDateTime(a.addedAt) })}
                  {a.authorLicenceNumber ? ` · ${a.authorLicenceNumber}` : ''}
                </p>
                {a.fileId ? (
                  <Button size="sm" variant="outline" className="mt-2 h-11" onClick={() => openFile(a.fileId!)}>
                    <Paperclip aria-hidden /> {t('openAttachment')}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}
