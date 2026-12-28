'use client';

import { Children, isValidElement, type ComponentType, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, Inbox, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import { formatDate as formatDateIn, formatRwf as formatRwfIn } from '@/i18n/format';
import common from '@/i18n/messages/common';
import statusText from '@/i18n/messages/status';

// Shared building blocks for every dashboard page. Use these instead of page-specific colours and cards,
// so the whole app keeps one look: PageHeader at the top, StatCard rows, Section cards, StatusBadge,
// Notice for messages, Loading, Empty and ErrorState.

// Money is shown in RWF with the chosen language's separators. Amounts arrive as strings from the API.
export const formatRwf = (amount: string | number | null | undefined) => formatRwfIn(amount);

/** A date in the chosen language and Rwanda time, e.g. "5 Jan 2027". */
export const formatDate = (value: string | null | undefined) => formatDateIn(value, 'medium');

/** Server error codes whose meaning does not depend on the page: shown in the person's language. */
const CODE_TEXT: Record<string, keyof typeof common.en> = {
  INTERNAL_ERROR: 'errorServer',
  DATABASE_ERROR: 'errorServer',
  EXTERNAL_SERVICE_ERROR: 'errorServer',
  RATE_LIMIT_ERROR: 'errorTooMany',
  AUTHORIZATION_ERROR: 'errorForbidden',
  SESSION_ERROR: 'errorSession',
  // Physician demo: the patient's file is recorded by the doctor; switched-off features; paid features.
  PATIENT_RECORD_READ_ONLY: 'errorRecordReadOnly',
  FEATURE_OFF: 'errorFeatureOff',
  PAYMENT_REQUIRED: 'errorPaymentRequired',
};

/** Field messages of a validation error ({ details: [{ field, message }] }, possibly nested). */
const detailText = (details: unknown): string | null => {
  const flat = (Array.isArray(details) ? details.flat(3) : []) as unknown[];
  const parts = flat
    .map((d) => (d && typeof d === 'object' && typeof (d as { message?: unknown }).message === 'string' ? (d as { message: string }).message : null))
    .filter((m): m is string => !!m && m !== 'Required');
  return parts.length ? [...new Set(parts)].join(' ') : null;
};

/** The error code of an API error, wherever the route put it ({ error: { code } } or { code }). */
export const errorCode = (error: unknown): string | null => {
  const data = (error as { response?: { data?: { code?: unknown; error?: unknown } } })?.response?.data;
  const nested = data && typeof data.error === 'object' && data.error ? (data.error as { code?: unknown }).code : undefined;
  const code = nested ?? data?.code;
  return typeof code === 'string' ? code : null;
};

// Error text from an axios error or a thrown string: known codes and network failures in the person's
// language; other server messages as the server wrote them (in English).
export const errorText = (error: unknown, fallback?: string) => {
  const e = error as { response?: { status?: number; data?: { message?: string; details?: unknown; error?: { message?: string; code?: string; details?: unknown } | string } }; message?: string; code?: string };
  const data = e?.response?.data;
  const code = errorCode(error);
  if (code && CODE_TEXT[code]) return translate(common, CODE_TEXT[code]);
  if (e?.response?.status === 429) return translate(common, 'errorTooMany');
  if (e?.response?.status && e.response.status >= 500) return translate(common, 'errorServer');
  if (e && typeof e === 'object' && !e.response && (e.code === 'ERR_NETWORK' || e.message === 'Network Error')) return translate(common, 'errorNetwork');
  const mainText = data?.message ?? (typeof data?.error === 'object' ? data.error?.message : typeof data?.error === 'string' ? data.error : undefined);
  const fields = detailText(data?.details) ?? (typeof data?.error === 'object' ? detailText(data.error?.details) : null);
  const serverText = fields && mainText ? (/^invalid request$/i.test(mainText) ? fields : `${mainText} ${fields}`) : mainText ?? fields ?? undefined;
  return serverText ?? (typeof error === 'string' ? error : e?.message) ?? fallback ?? translate(common, 'errorGeneric');
};

/** An appointment that can still be joined, rescheduled or cancelled (not finished or called off). */
export const isOpenAppointment = (status: string | null | undefined) =>
  !['completed', 'cancelled', 'no_show'].includes((status ?? '').toLowerCase());

type Tone = 'green' | 'blue' | 'amber' | 'red' | 'violet' | 'gray';

const TONE_CLASSES: Record<Tone, { badge: string; dot: string }> = {
  green: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
  blue: { badge: 'bg-sky-50 text-sky-700 ring-sky-600/20', dot: 'bg-sky-500' },
  amber: { badge: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500' },
  red: { badge: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500' },
  violet: { badge: 'bg-violet-50 text-violet-700 ring-violet-600/20', dot: 'bg-violet-500' },
  gray: { badge: 'bg-slate-50 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400' },
};

const STATUS_TONE: Record<string, Tone> = {
  pending: 'amber',
  pending_verification: 'amber',
  pending_approval: 'amber',
  invited: 'blue',
  closed: 'gray',
  removed: 'gray',
  in_progress: 'amber',
  active: 'green',
  verified: 'green',
  paid: 'green',
  processed: 'green',
  completed: 'green',
  approved: 'blue',
  scheduled: 'blue',
  confirmed: 'blue',
  rescheduled: 'violet',
  refunded: 'violet',
  revoked: 'red',
  rejected: 'red',
  failed: 'red',
  suspended: 'red',
  cancelled: 'red',
  no_show: 'red',
  inactive: 'gray',
  unpaid: 'amber',
  overdue: 'red',
  ongoing: 'amber',
  submitted: 'green',
  emergency: 'red',
  resolved: 'gray',
  urgent: 'amber',
  watch: 'blue',
  information: 'gray',
  open: 'red',
  acknowledged: 'blue',
  escalated: 'violet',
  delivered: 'green',
  accepted: 'blue',
  sent: 'blue',
  skipped: 'gray',
  waiting: 'amber',
  called: 'blue',
  in_service: 'violet',
  left: 'gray',
  proposed: 'amber',
  retired: 'gray',
  keep: 'green',
  remove: 'red',
  unassessed: 'gray',
  // Section 8: cases, prescriptions, referrals, tasks
  new: 'amber',
  assigned: 'blue',
  awaiting_info: 'violet',
  routine: 'gray',
  soon: 'blue',
  draft: 'amber',
  signed: 'green',
  valid: 'green',
  intact: 'green',
  tampered: 'red',
  expired: 'red',
  unsigned: 'gray',
  declined: 'red',
  done: 'green',
  provisional: 'amber',
  withdrawn: 'gray',
  no_issue: 'green',
  action_needed: 'amber',
  incident_raised: 'red',
  current: 'green',
  replaced: 'gray',
  // Section 11: support, incidents, monitoring, clinical content
  waiting_on_requester: 'violet',
  reported: 'red',
  investigating: 'amber',
  actions_pending: 'violet',
  low: 'gray',
  normal: 'gray',
  high: 'amber',
  moderate: 'amber',
  major: 'red',
  critical: 'red',
  firing: 'red',
  ok: 'green',
  degraded: 'amber',
  down: 'red',
  not_configured: 'gray',
  off: 'gray',
  draft_allowed: 'amber',
  draft_refused: 'red',
  approved_without_record: 'red',
  missing: 'red',
  limited: 'blue',
  // Section 13: partners, coverages, claims, identity, dispatch
  unverified: 'amber',
  not_eligible: 'red',
  eligible: 'green',
  unknown: 'gray',
  error: 'red',
  partially_approved: 'violet',
  not_checked: 'gray',
  not_verified: 'amber',
  not_matched: 'red',
  requested: 'amber',
  dispatch_confirmed: 'green',
  // Section 14: message deliveries
  queued: 'amber',
  sending: 'blue',
};

/** label: text to show instead of the raw status (the colour still follows value). */
export function StatusBadge({ value, className, label }: { value: string | null | undefined; className?: string; label?: string }) {
  const t = useT(statusText);
  const key = (value ?? '').toLowerCase().replace(/\s+/g, '_');
  const tone = TONE_CLASSES[STATUS_TONE[key] ?? 'gray'];
  // Known statuses in the person's language; anything else as sent, made readable.
  const known = key in statusText.en ? t(key as keyof typeof statusText.en) : null;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', label || known ? '' : 'capitalize', tone.badge, className)}>
      <span className={cn('size-1.5 rounded-full', tone.dot)} aria-hidden />
      {label ?? known ?? (value || t('unknown')).replace(/_/g, ' ')}
    </span>
  );
}

/** Title block at the top of a page. */
export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">{title}</h2>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const ICON_TONE: Record<Tone, string> = {
  green: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-sky-50 text-sky-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-rose-50 text-rose-600',
  violet: 'bg-violet-50 text-violet-600',
  gray: 'bg-brand-50 text-brand-600',
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'gray',
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ComponentType<{ className?: string }>;
  tone?: Tone;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon ? (
          <span className={cn('grid size-10 place-items-center rounded-full', ICON_TONE[tone])}>
            <Icon className="size-5" />
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Section({
  title,
  description,
  action,
  children,
  className,
  flush = false,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** true: no inner padding (for tables that run edge to edge). */
  flush?: boolean;
}) {
  return (
    <section className={cn('overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[var(--shadow-card)]', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className={flush ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

export function Notice({ tone = 'info', children, className }: { tone?: 'info' | 'error' | 'success' | 'warning'; children: ReactNode; className?: string }) {
  const tones = {
    info: { box: 'border-sky-200 bg-sky-50 text-sky-900', icon: Info, iconClass: 'text-sky-500' },
    error: { box: 'border-rose-200 bg-rose-50 text-rose-900', icon: AlertCircle, iconClass: 'text-rose-500' },
    success: { box: 'border-emerald-200 bg-emerald-50 text-emerald-900', icon: CheckCircle2, iconClass: 'text-emerald-500' },
    warning: { box: 'border-amber-200 bg-amber-50 text-amber-900', icon: TriangleAlert, iconClass: 'text-amber-500' },
  }[tone];
  const Icon = tones.icon;
  return (
    <div className={cn('flex gap-3 rounded-2xl border px-4 py-3 text-sm', tones.box, className)} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', tones.iconClass)} aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Skeleton rows while data loads. */
export function Loading({ label, rows = 3 }: { label?: string; rows?: number }) {
  const tc = useT(common);
  return (
    <div className="space-y-3 py-2" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label ?? tc('loading')}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" style={{ opacity: 1 - i * 0.2 }} />
      ))}
    </div>
  );
}

export function Empty({ children, icon: Icon = Inbox, action }: { children: ReactNode; icon?: ComponentType<{ className?: string }>; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand-50 to-sky-50 text-brand-600 ring-8 ring-brand-50/40">
        <Icon className="size-6" aria-hidden />
      </span>
      <p className="max-w-sm text-sm text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}

/** Consistent table styling: wrap a <table> in this. */
export function DataTable({ children }: { children: ReactNode }) {
  return (
    <div className="relative -mx-px overflow-x-auto">
      <table className="w-full text-left text-sm [&_tbody_tr]:border-t [&_tbody_tr]:border-border [&_tbody_tr:hover]:bg-muted/50 [&_td]:px-5 [&_td]:py-3 [&_td]:align-middle [&_th]:bg-muted/60 [&_th]:px-5 [&_th]:py-2.5 [&_th]:text-xs [&_th]:font-medium [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-slate-500">
        {children}
      </table>
    </div>
  );
}

/** A list or page that failed to load: a plain message and a retry button. */
export function ErrorState({ error, onRetry, message }: { error?: unknown; onRetry?: () => void; message?: ReactNode }) {
  const tc = useT(common);
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center" role="alert">
      <span className="grid size-14 place-items-center rounded-full bg-rose-50 text-rose-500">
        <AlertCircle className="size-6" aria-hidden />
      </span>
      <p className="max-w-sm text-sm text-foreground">{message ?? (error ? errorText(error, tc('errorLoad')) : tc('errorLoad'))}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RefreshCw className="size-4" aria-hidden /> {tc('retry')}
        </button>
      ) : null}
    </div>
  );
}

/** A calm single line when every list on a page is empty ("All caught up"). */
export function AllCaughtUp({ title, children, icon: Icon = CheckCircle2 }: { title: ReactNode; children?: ReactNode; icon?: ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-card p-4" role="status">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-card text-emerald-600 ring-1 ring-emerald-200">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{title}</p>
        {children ? <p className="text-sm text-muted-foreground">{children}</p> : null}
      </div>
    </div>
  );
}

/** A gradient hero at the top of a page: greeting or title, one line, optional actions on the right. */
export function Hero({
  eyebrow,
  title,
  description,
  actions,
  children,
  tone = 'brand',
  icon: Icon,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  tone?: 'brand' | 'ai';
  icon?: ComponentType<{ className?: string }>;
}) {
  return (
    <section className={cn('relative overflow-hidden rounded-3xl p-6 text-white shadow-[var(--shadow-raised)] sm:p-8', tone === 'ai' ? 'ai-gradient' : 'hero-gradient')}>
      <svg aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-56 text-white/10" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="24" />
        <circle cx="100" cy="100" r="22" fill="currentColor" />
      </svg>
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          {eyebrow ? <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/20">{eyebrow}</p> : null}
          <h2 className="flex items-center gap-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {Icon ? <Icon className="size-7 shrink-0" aria-hidden /> : null}
            <span className="min-w-0">{title}</span>
          </h2>
          {description ? <div className="mt-2 text-[15px] leading-relaxed text-white/90">{description}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children ? <div className="relative mt-6">{children}</div> : null}
    </section>
  );
}

/** Icon in a soft round tile, used in lists and action rows. */
export function IconTile({ icon: Icon, tone = 'gray', className }: { icon: ComponentType<{ className?: string }>; tone?: Tone; className?: string }) {
  return (
    <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', ICON_TONE[tone], className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

const STAT_COLS: Record<number, string> = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' };
/** A row of StatCards that leaves out the ones showing 0 (no walls of zero cards). Nothing left: nothing shown. */
export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  const items = Children.toArray(children).filter((c) => !(isValidElement(c) && (c.props as { value?: unknown }).value === 0));
  if (items.length === 0) return null;
  return <div className={cn('grid gap-4', STAT_COLS[Math.min(items.length, 4)], className)}>{items}</div>;
}
