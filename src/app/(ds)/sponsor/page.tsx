'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  Hourglass,
  Receipt,
  ShieldCheck,
  ShieldOff,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import {
  DataTable,
  Empty,
  ErrorState,
  Loading,
  Notice,
  PageHeader,
  Section,
  StatCard, StatGrid,
  Hero,
  StatusBadge,
  errorText,
  formatDate,
  formatRwf,
} from '@/components/dashboard/common';
import { useSponsorDashboard } from '@/hooks/useDashboards';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/sponsor';
import common from '@/i18n/messages/common';

type Key = keyof typeof text.en;

/** Relationship values (SponsorRelationship) → their words in the sponsor dictionary. */
const RELATIONSHIP_TEXT: Record<string, Key> = {
  parent: 'relParent',
  child: 'relChild',
  spouse: 'relSpouse',
  sibling: 'relSibling',
  guardian: 'relGuardian',
  other: 'relOther',
};

const APPOINTMENT_TYPE_TEXT: Record<string, Key> = {
  consultation: 'typeConsultation',
  follow_up: 'typeFollowUp',
  emergency: 'typeEmergency',
  telemedicine: 'typeTelemedicine',
  routine_checkup: 'typeRoutineCheckup',
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || '?';

export default function SponsorDashboardPage() {
  const t = useT(text);
  const tc = useT(common);
  const { data, isLoading, error, refetch } = useSponsorDashboard();
  const relationship = (r: string) => (RELATIONSHIP_TEXT[r] ? t(RELATIONSHIP_TEXT[r]) : r.replace(/_/g, ' '));
  const appointmentType = (v: string) => (APPOINTMENT_TYPE_TEXT[v] ? t(APPOINTMENT_TYPE_TEXT[v]) : v.replace(/_/g, ' '));

  if (isLoading) {
    return (
      <div>
        <PageHeader title={t('dashboardTitle')} description={t('dashboardDescription')} />
        <Loading rows={4} />
      </div>
    );
  }
  if (error || !data) {
    return (
      <div>
        <PageHeader title={t('dashboardTitle')} description={t('dashboardDescription')} />
        <ErrorState error={error} message={errorText(error, t('dashboardLoadFailed'))} onRetry={() => refetch()} />
      </div>
    );
  }

  const { summary } = data.invoices;
  const toPay = summary.pendingCount > 0;
  return (
    <div className="space-y-6">
      <Hero
        icon={HeartHandshake}
        title={t('dashboardTitle')}
        description={t('dashboardDescription')}
        actions={
          <>
            <Button asChild size="lg" className="bg-white text-[#0f5f58] shadow-md hover:bg-white/90">
              <Link href="/sponsor/invoices"><CreditCard aria-hidden /> {toPay ? t('payInvoicesCount', { count: summary.pendingCount }) : t('allInvoices')}</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-white ring-1 ring-white/40 hover:bg-white/15 hover:text-white">
              <Link href="/sponsor/links"><UserPlus aria-hidden /> {t('managePatientLinks')}</Link>
            </Button>
          </>
        }
      />

      {/* The two main tasks first: invoices waiting to be paid, then the people you support. */}
      {toPay ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-amber-600" aria-hidden>
              <Wallet className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-amber-900">{t('toPayTitle', { count: summary.pendingCount })}</p>
              <p className="text-sm text-amber-900">{t('toPayText', { amount: formatRwf(summary.pendingAmount) })}</p>
            </div>
          </div>
          <Button asChild className="h-11">
            <Link href="/sponsor/invoices">{t('payNow')}</Link>
          </Button>
        </div>
      ) : null}

      <Notice>{t('noMedicalAccessNotice')}</Notice>

      <StatGrid>
        <StatCard label={t('statLinked')} value={data.linkedPatients.length} icon={Users} tone="blue" />
        <StatCard label={t('statWaiting')} value={data.pendingRequests.length} hint={t('statWaitingHint')} icon={Hourglass} tone="amber" />
        <StatCard label={t('statUnpaid')} value={summary.pendingCount} hint={formatRwf(summary.pendingAmount)} icon={Wallet} tone="red" />
        <StatCard label={t('statPaid')} value={summary.paidCount} hint={formatRwf(summary.paidAmount)} icon={CheckCircle2} tone="green" />
      </StatGrid>

      <Section
        title={t('linkedPatients')}
        description={t('linkedPatientsHint')}
        action={
          data.linkedPatients.length > 0 ? (
            <Button variant="outline" className="h-11" asChild>
              <Link href="/sponsor/links"><UserPlus aria-hidden /> {t('linkPatient')}</Link>
            </Button>
          ) : undefined
        }
      >
        {data.linkedPatients.length === 0 ? (
          <Empty
            icon={Users}
            action={
              <Button className="h-11" asChild>
                <Link href="/sponsor/links"><UserPlus aria-hidden /> {t('linkPatient')}</Link>
              </Button>
            }
          >
            {t('noLinkedPatients')}
          </Empty>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.linkedPatients.map((p) => (
              <li key={p.linkId} className="flex items-start gap-3 rounded-xl border border-border p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700" aria-hidden>
                  {initials(p.name)}
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div>
                    <p className="truncate font-medium text-slate-900">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{relationship(p.relationship)}</p>
                  </div>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 text-xs',
                      p.medicalAccessGranted ? 'text-emerald-700' : 'text-muted-foreground',
                    )}
                  >
                    {p.medicalAccessGranted ? <ShieldCheck className="size-3.5" aria-hidden /> : <ShieldOff className="size-3.5" aria-hidden />}
                    {p.medicalAccessGranted ? t('medicalAccessGranted') : t('noMedicalAccess')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {data.pendingRequests.length > 0 ? (
        <Section title={t('requestsWaiting')} flush>
          <ul className="divide-y divide-border">
            {data.pendingRequests.map((r) => (
              <li key={r.linkId} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <span className="font-medium text-slate-900">{r.patientName}</span>
                <span className="flex items-center gap-3 text-muted-foreground">
                  {t('requestedOn', { date: formatDate(r.requestedAt) })}
                  <StatusBadge value="pending" />
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-5">
        <Section
          title={t('recentInvoices')}
          className="lg:col-span-3"
          flush
          action={
            <Button asChild className="h-11" variant={toPay ? 'default' : 'outline'}>
              <Link href="/sponsor/invoices">{toPay ? t('payInvoicesCount', { count: summary.pendingCount }) : t('allInvoices')}</Link>
            </Button>
          }
        >
          {data.invoices.recent.length === 0 ? (
            <Empty icon={Receipt}>{t('noInvoicesYet')}</Empty>
          ) : (
            <DataTable>
              <thead>
                <tr>
                  <th>{t('colInvoice')}</th>
                  <th>{t('colPatient')}</th>
                  <th>{t('colDate')}</th>
                  <th className="text-right">{t('colAmount')}</th>
                  <th>{t('colStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {data.invoices.recent.map((inv) => (
                  <tr key={inv.invoiceId}>
                    <td className="whitespace-nowrap font-medium text-slate-900">{inv.invoiceNumber ?? tc('dash')}</td>
                    <td>{inv.patientName}</td>
                    <td className="whitespace-nowrap">{formatDate(inv.invoiceDate)}</td>
                    <td className="whitespace-nowrap text-right tabular-nums">{formatRwf(inv.totalAmount)}</td>
                    <td><StatusBadge value={inv.invoiceStatus === 'pending' ? 'unpaid' : inv.invoiceStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </Section>

        <Section title={t('recentPayments')} className="lg:col-span-2" flush>
          {data.recentPayments.length === 0 ? (
            <Empty icon={CreditCard}>{t('noPayments')}</Empty>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.recentPayments.map((p) => (
                <li key={p.txRef} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{p.patientName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(p.completedAt)}</p>
                  </div>
                  <span className="whitespace-nowrap font-medium tabular-nums text-slate-900">{formatRwf(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title={t('upcomingAppointments')} flush>
        {data.upcomingAppointments.length === 0 ? (
          <Empty icon={CalendarDays}>{t('noUpcoming')}</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>{t('colPatient')}</th>
                <th>{t('colDoctor')}</th>
                <th>{t('colDate')}</th>
                <th>{t('colType')}</th>
                <th>{t('colStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {data.upcomingAppointments.map((a) => (
                <tr key={a.appointmentId}>
                  <td className="font-medium text-slate-900">{a.patientName}</td>
                  <td>{a.doctorName}</td>
                  <td className="whitespace-nowrap tabular-nums">{t('dateAndTime', { date: formatDate(a.scheduledDate), time: a.scheduledTime.slice(0, 5) })}</td>
                  <td>{appointmentType(a.appointmentType)}</td>
                  <td><StatusBadge value={a.appointmentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
