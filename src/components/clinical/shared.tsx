'use client';

import { formatDate, formatDateTime } from '@/i18n/format';
import { useId, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { useClinicians, useMyProfessional } from '@/hooks/useClinical';
import { useAuthHooks } from '@/hooks/useAuth';
import type { Profession } from '@/types/clinical';
import { PortalLink } from '@/components/ui/PortalLink';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/clinicalShared';

// Small pieces shared by the section 8 pages.

export const field = 'min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
export const when = (iso: string | null | undefined) => formatDateTime(iso);
export const day = (iso: string | null | undefined) => formatDate(iso);
export const words = (value: string | null | undefined) => (value ?? '').replace(/_/g, ' ');

/** "datetime-local" value for now (local time), and back to ISO. */
export const localNow = (plusHours = 0) => {
  const d = new Date(Date.now() + plusHours * 3600_000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
export const localToIso = (value: string) => new Date(value).toISOString();

export const httpStatus = (error: unknown) => (error as { response?: { status?: number } })?.response?.status;

/** Run a mutation with a toast on success and the server's message on failure. */
export const runWith = async <R,>(p: Promise<R>, done: string, after?: (r: R) => void) => {
  try {
    const r = await p;
    toast.success(done);
    after?.(r);
    return r;
  } catch (error) {
    toast.error(errorText(error));
    return undefined;
  }
};

export const useRole = () => {
  const { user } = useAuthHooks();
  const t = user?.userType ?? '';
  return {
    isDoctor: t === 'doctor',
    isNurse: t === 'nurse',
    isClinician: t === 'doctor' || t === 'nurse',
    isAdmin: t === 'admin' || t === 'super_admin',
    userId: user?.userId ?? '',
  };
};

/** CL02: shown on every clinical page while the clinician is not verified. */
export function ProfessionalBanner() {
  const t = useT(text);
  const { isClinician } = useRole();
  const { data } = useMyProfessional(isClinician);
  if (!isClinician || !data || data.verified) return null;
  return (
    <Notice tone="warning" className="mb-6">
      <span className="flex flex-wrap items-center gap-2">
        <ShieldAlert className="size-4" aria-hidden />
        <strong>{t('notVerifiedTitle')}</strong> {t('notVerifiedBody', { reason: data.reason })}
        <PortalLink href="/clinical/profile" className="font-medium underline">{t('goToRegistration')}</PortalLink>
      </span>
    </Notice>
  );
}

/** Pick a verified clinician (from GET /clinical/clinicians). */
export function ClinicianSelect({
  value,
  onChange,
  profession,
  exclude,
  label,
  required,
}: {
  value: string;
  onChange: (userId: string) => void;
  profession?: Profession;
  exclude?: (string | null | undefined)[];
  label?: string;
  required?: boolean;
}) {
  const t = useT(text);
  const tc = useT(common);
  const { data, isLoading } = useClinicians(profession);
  const list = (data ?? []).filter((c) => !exclude?.includes(c.userId));
  const professionText = (p: string) => (p === 'doctor' ? t('profession_doctor') : p === 'nurse' ? t('profession_nurse') : p);
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-slate-700">{label ?? t('clinician')}</span>
      <select className={field} value={value} onChange={(e) => onChange(e.target.value)} required={required}>
        <option value="">{isLoading ? tc('loading') : list.length ? t('choose') : t('nobody')}</option>
        {list.map((c) => (
          <option key={c.userId} value={c.userId}>
            {c.name || t('unnamed')} · {professionText(c.profession)}{c.specialty ? ` · ${c.specialty}` : ''}
          </option>
        ))}
      </select>
    </label>
  );
}

/** A button that opens a small form asking for a reason (or note) before running an action. */
export function ReasonAction({
  label,
  prompt,
  submitLabel,
  optional,
  variant = 'outline',
  onSubmit,
  children,
  disabled,
}: {
  label: string;
  prompt: string;
  submitLabel?: string;
  optional?: boolean;
  variant?: 'outline' | 'default' | 'destructive' | 'ghost';
  onSubmit: (reason: string) => Promise<unknown>;
  /** Extra fields shown above the reason. */
  children?: ReactNode;
  disabled?: boolean;
}) {
  const t = useT(text);
  const tc = useT(common);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);
  const fieldId = useId();
  if (!open) {
    return (
      <Button type="button" variant={variant} className="h-11" onClick={() => setOpen(true)} disabled={disabled}>
        {label}
      </Button>
    );
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!optional && !reason.trim()) return setMissing(true);
    setMissing(false);
    setBusy(true);
    try {
      const ok = await onSubmit(reason.trim());
      if (ok !== undefined) {
        setOpen(false);
        setReason('');
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="w-full space-y-2 rounded-lg border border-border bg-slate-50/60 p-3">
      {children}
      <label className="block space-y-1 text-sm" htmlFor={fieldId}>
        <span className="font-medium text-slate-700">{optional ? t('fieldOptional', { label: prompt }) : prompt}</span>
        <textarea
          id={fieldId}
          className={`${field} min-h-16`}
          value={reason}
          onChange={(e) => { setReason(e.target.value); if (missing) setMissing(false); }}
          maxLength={2000}
          aria-invalid={missing}
          aria-describedby={missing ? `${fieldId}-error` : undefined}
        />
      </label>
      {missing ? <p id={`${fieldId}-error`} role="alert" className="text-xs font-medium text-rose-700">{t('fillThis')}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" className="h-11" variant={variant === 'destructive' ? 'destructive' : 'default'} disabled={busy}>
          {submitLabel ?? label}
        </Button>
        <Button type="button" className="h-11" variant="ghost" onClick={() => { setOpen(false); setMissing(false); }}>{tc('cancel')}</Button>
      </div>
    </form>
  );
}
