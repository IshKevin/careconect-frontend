'use client';

import { type ComponentType } from 'react';
import Link from 'next/link';
import {
  Activity,
  BellRing,
  Bot,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Database,
  Eye,
  FileHeart,
  FileText,
  FlaskConical,
  MessageSquare,
  MessageSquareText,
  NotebookPen,
  PhoneCall,
  Pill,
  Receipt,
  ShieldCheck,
  Siren,
  Sparkles,
  UserRound,
  BarChart3,
  Archive,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Hero, Loading, Section, StatCard, StatGrid, StatusBadge } from '@/components/dashboard/common';
import { useMyData } from '@/hooks/useAiData';
import { useI18n, useT } from '@/i18n/I18nProvider';
import { formatDate, formatDateTime } from '@/i18n/format';
import text from '@/i18n/messages/myData';
import common from '@/i18n/messages/common';

// "My data" (privacy): a plain-language inventory of what IsanoMed holds about the signed-in patient,
// why, who viewed it, their consents, AI use, pseudonymised statistics and retention. The server
// counts; the purpose of each category is UI text here, keyed by the category id.

type Key = keyof typeof text.en;
type Icon = ComponentType<{ className?: string }>;
const CATEGORY: Record<string, { icon: Icon; href?: string; tone: string }> = {
  profile: { icon: UserRound, href: '/patient/profile', tone: 'bg-brand-50 text-brand-700' },
  health_history: { icon: FileHeart, href: '/patient/medical-history', tone: 'bg-rose-50 text-rose-700' },
  contacts: { icon: PhoneCall, href: '/patient/emergency-contacts', tone: 'bg-amber-50 text-amber-700' },
  appointments: { icon: CalendarDays, href: '/patient/appointments', tone: 'bg-sky-50 text-sky-700' },
  consultations: { icon: NotebookPen, href: '/patient/consultations', tone: 'bg-sky-50 text-sky-700' },
  prescriptions: { icon: Pill, href: '/patient/prescriptions', tone: 'bg-violet-50 text-violet-700' },
  lab_results: { icon: FlaskConical, href: '/patient/lab-results', tone: 'bg-emerald-50 text-emerald-700' },
  measurements: { icon: Activity, href: '/patient/measurements', tone: 'bg-emerald-50 text-emerald-700' },
  documents: { icon: FileText, tone: 'bg-slate-100 text-slate-700' },
  emergency_cases: { icon: Siren, href: '/patient/emergency', tone: 'bg-rose-50 text-rose-700' },
  payments: { icon: Receipt, href: '/patient/invoices', tone: 'bg-amber-50 text-amber-700' },
  intake_answers: { icon: MessageSquareText, href: '/patient/intake', tone: 'bg-brand-50 text-brand-700' },
  messages: { icon: MessageSquare, href: '/patient/messages', tone: 'bg-sky-50 text-sky-700' },
  ai_runs: { icon: Sparkles, href: '/patient/ai', tone: 'bg-violet-50 text-violet-700' },
};
const ROLE: Record<string, Key> = {
  doctor: 'role_doctor',
  nurse: 'role_nurse',
  staff: 'role_staff',
  admin: 'role_admin',
  super_admin: 'role_super_admin',
  system: 'role_system',
  sponsor: 'role_former_payer',
};

const has = (key: string): key is Key => key in text.en;

export default function MyDataPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { data, isLoading, error, refetch } = useMyData();

  const catName = (id: string) => (has(`cat_${id}`) ? t(`cat_${id}` as Key) : id.replace(/_/g, ' '));
  const catWhy = (id: string) => (has(`cat_${id}_why`) ? t(`cat_${id}_why` as Key) : t('cat_other_why'));
  const purposeName = (p: string) => (has(`purpose_${p}`) ? t(`purpose_${p}` as Key) : p.replace(/_/g, ' '));
  const roleName = (r: string) => (ROLE[r] ? t(ROLE[r]) : r.replace(/_/g, ' '));

  const hero = (
    <Hero
      icon={Database}
      eyebrow={<><ShieldCheck className="size-3.5" aria-hidden /> {t('eyebrow')}</>}
      title={t('title')}
      description={
        <>
          <p>{t('intro')}</p>
          {data ? <p className="mt-1 text-sm text-white/80">{t('updatedAt', { date: formatDateTime(data.generatedAt) })}</p> : null}
        </>
      }
    />
  );

  if (isLoading) return <div className="space-y-6">{hero}<Loading rows={6} /></div>;
  if (error || !data) {
    return (
      <div className="space-y-6">
        {hero}
        <Section title={t('title')}><ErrorState error={error} message={t('loadError')} onRetry={() => refetch()} /></Section>
      </div>
    );
  }

  const held = data.categories.filter((c) => c.count > 0).sort((a, b) => b.count - a.count);
  const empty = data.categories.filter((c) => c.count === 0);
  const totalRecords = data.categories.reduce((s, c) => s + c.count, 0);
  const agreed = data.consents.filter((c) => c.status === 'granted').length;

  return (
    <div className="space-y-6">
      {hero}

      <StatGrid className="grid-cols-2">
        <StatCard label={t('statRecords')} value={totalRecords} icon={Database} />
        <StatCard label={t('statViews')} value={data.access.last30Days} icon={Eye} tone="blue" />
        <StatCard label={t('statAi')} value={data.ai.runs} icon={Sparkles} tone="violet" />
        <StatCard label={t('statConsents')} value={t('ofConsents', { a: agreed, b: data.consents.length })} icon={ShieldCheck} tone="green" />
      </StatGrid>

      <Section title={t('categoriesTitle')} description={t('categoriesHint')}>
        <ul className="grid gap-3 md:grid-cols-2">
          {held.map((c) => {
            const meta = CATEGORY[c.id] ?? { icon: Archive, tone: 'bg-slate-100 text-slate-700' };
            const Icon = meta.icon;
            return (
              <li key={c.id} className="flex gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
                <span className={`grid size-11 shrink-0 place-items-center rounded-full ${meta.tone}`}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-semibold text-foreground">{catName(c.id)}</h3>
                    <span className="text-sm font-semibold tabular-nums text-brand-700">{t('count', { count: c.count })}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{catWhy(c.id)}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">{c.lastUpdatedAt ? t('lastUpdated', { date: formatDate(c.lastUpdatedAt, 'medium') }) : ''}</span>
                    {meta.href ? (
                      <Link href={meta.href} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-700 hover:underline sm:min-h-9">
                        {t('open')} <ChevronRight className="size-4" aria-hidden />
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {empty.length ? (
          <p className="mt-4 rounded-2xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
            {t('emptyCategories', { list: empty.map((c) => catName(c.id)).join(', ') })}
          </p>
        ) : null}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section
          title={t('consentsTitle')}
          description={t('consentsHint')}
          action={<Button asChild variant="outline" size="sm"><Link href="/patient/consents">{t('change')}</Link></Button>}
        >
          <ul className="divide-y divide-border">
            {data.consents.map((c) => (
              <li key={c.purpose} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{purposeName(c.purpose)}</p>
                  {c.updatedAt ? <p className="text-xs text-muted-foreground">{formatDate(c.updatedAt, 'medium')}</p> : null}
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    value={c.status === 'granted' ? 'active' : c.status === 'withdrawn' ? 'withdrawn' : 'unknown'}
                    label={c.status === 'granted' ? t('statusGranted') : c.status === 'withdrawn' ? t('statusWithdrawn') : t('statusNever')}
                  />
                  <Link href={c.purpose === 'ai_assistance' ? '/patient/ai' : '/patient/consents'} className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-brand-700 hover:underline sm:min-h-9">
                    {t('change')}<span className="sr-only">: {purposeName(c.purpose)}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          title={t('accessTitle')}
          description={t('accessHint')}
          action={<Button asChild variant="outline" size="sm"><Link href="/patient/access-history"><Eye aria-hidden /> {t('accessAll')}</Link></Button>}
        >
          <p className="mb-3 text-sm font-medium text-foreground">{t('accessCount', { count: data.access.last30Days })}</p>
          {data.access.latest.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('accessNone')}</p>
          ) : (
            <>
              <ul className="space-y-2">
                {data.access.latest.map((a, i) => (
                  <li key={`${a.at}-${i}`} className="flex items-start gap-3 rounded-xl bg-muted/50 px-3 py-2.5">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-card text-sky-600 ring-1 ring-border">
                      <Eye className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 text-sm">
                      <p className="font-medium text-foreground">{roleName(a.actorRole)}</p>
                      <p className="text-muted-foreground" lang="en">{a.action}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(a.at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {lang !== 'en' ? <p className="mt-2 text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
            </>
          )}
        </Section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <InfoCard icon={Bot} title={t('aiTitle')} tone="bg-violet-50 text-violet-700">
          {data.ai.runs > 0 ? (
            <>
              <p>{t('aiRuns', { count: data.ai.runs })}</p>
              {data.ai.lastRunAt ? <p className="text-muted-foreground">{t('aiLast', { date: formatDateTime(data.ai.lastRunAt) })}</p> : null}
            </>
          ) : (
            <p>{t('aiNever')}</p>
          )}
          <p className="mt-2 flex items-center gap-2">
            <StatusBadge
              value={data.ai.consent === 'granted' ? 'active' : data.ai.consent === 'withdrawn' ? 'withdrawn' : 'unknown'}
              label={`${t('purpose_ai_assistance')}: ${data.ai.consent === 'granted' ? t('statusGranted') : data.ai.consent === 'withdrawn' ? t('statusWithdrawn') : t('statusNever')}`}
            />
          </p>
          <Link href="/patient/ai" className="mt-2 inline-flex min-h-11 items-center gap-1 font-medium text-brand-700 hover:underline">
            {t('aiOpen')} <ChevronRight className="size-4" aria-hidden />
          </Link>
        </InfoCard>

        <InfoCard icon={BarChart3} title={t('sharingTitle')} tone="bg-sky-50 text-sky-700" badge={<StatusBadge value="active" label={t('sharingBadge')} />}>
          <p className="text-muted-foreground">{t('sharingText')}</p>
        </InfoCard>

        <InfoCard
          icon={ClipboardList}
          title={t('retentionTitle')}
          tone="bg-amber-50 text-amber-700"
          badge={<StatusBadge value={data.retention.status === 'draft' ? 'draft' : 'approved'} label={data.retention.status === 'draft' ? t('retentionDraft') : t('retentionApproved')} />}
        >
          <p className="text-muted-foreground">{data.retention.status === 'draft' ? t('retentionDraftText') : data.retention.note}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm"><Link href="/patient/record-corrections">{t('askCorrection')}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link href="/support"><BellRing aria-hidden /> {t('askHelp')}</Link></Button>
          </div>
        </InfoCard>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, title, tone, badge, children }: { icon: Icon; title: string; tone: string; badge?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 text-sm shadow-[var(--shadow-card)]">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${tone}`}>
          <Icon className="size-5" aria-hidden />
        </span>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {badge ? <span className="ml-auto">{badge}</span> : null}
      </div>
      {children}
    </section>
  );
}
