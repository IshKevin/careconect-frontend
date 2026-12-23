'use client';

import { formatDate, formatDateTime } from '@/i18n/format';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { FileDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Notice, errorText } from '@/components/dashboard/common';
import { downloadPatientRecord } from '@/lib/api/coordination';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/insurance';
import common from '@/i18n/messages/common';

// Small pieces shared by the section 13 pages.

export const FIELD = 'min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm aria-[invalid=true]:border-destructive';
export const SELECT =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 aria-[invalid=true]:border-destructive';
export const words = (v: string | null | undefined) => (v ?? '').replace(/_/g, ' ');
export const when = (iso: string | null | undefined) => formatDateTime(iso);
export const day = (value: string | null | undefined) => formatDate(value);
export const httpStatus = (error: unknown) => (error as { response?: { status?: number } })?.response?.status;
export const shortId = (id: string | null | undefined) => (id ? `${id.slice(0, 8)}…` : '—');

// Label maps from src/types/coordination → words in the insurance dictionary (the English maps stay the fallback).
export type InsuranceKey = keyof typeof text.en;
export const HOLDER_KEY: Record<string, InsuranceKey> = { self: 'holderSelf', family_member: 'holderFamily', employer: 'holderEmployer' };
export const COVERAGE_STATUS_KEY: Record<string, InsuranceKey> = {
  unverified: 'coverageUnverified',
  verified: 'coverageVerified',
  not_eligible: 'coverageNotEligible',
  expired: 'coverageExpired',
  removed: 'coverageRemoved',
};
export const METHOD_KEY: Record<string, InsuranceKey> = {
  phone: 'methodPhone',
  insurer_portal: 'methodPortal',
  card_seen: 'methodCard',
  letter: 'methodLetter',
  integration: 'methodIntegration',
};
export const RESULT_KEY: Record<string, InsuranceKey> = { eligible: 'resultEligible', not_eligible: 'resultNotEligible', unknown: 'resultUnknown', error: 'resultError' };

/** A value's label in the person's language: the dictionary word if known, else the English map, else the value made readable. */
export const labelOf = (
  t: TFunction<typeof text.en>,
  keys: Record<string, InsuranceKey>,
  value: string | null | undefined,
  fallback?: Record<string, string>,
) => (value && keys[value] ? t(keys[value]) : (value && fallback?.[value]) ?? words(value));

/** Errors keyed by field name. Empty when the form is valid. */
export type FieldErrors = Record<string, string>;

/**
 * A labelled form field with its hint and error right under it. The input inside must use the
 * same id, and aria-invalid / aria-describedby from fieldProps(), so screen readers hear the error.
 */
export function Field({ id, label, hint, error, children, className }: { id: string; label: ReactNode; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className ?? 'space-y-1'}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} className="text-xs font-medium text-rose-700" role="alert">{error}</p> : null}
    </div>
  );
}

/** aria props for the input inside a Field. */
export const fieldProps = (id: string, error?: string, hint?: boolean) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(' ') || undefined,
});

/**
 * A dialog holding a form. The server's error stays inside the dialog, which stays open, so the
 * person can correct it.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  busy,
  error,
  onSubmit,
  children,
  destructive,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  submitLabel?: string;
  busy?: boolean;
  error?: string | null;
  onSubmit: () => void;
  children: ReactNode;
  destructive?: boolean;
}) {
  const tc = useT(common);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-card sm:rounded-2xl">
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          {children}
          {error ? <Notice tone="error">{error}</Notice> : null}
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)} disabled={busy}>{tc('cancel')}</Button>
            <Button type="submit" className="h-11" variant={destructive ? 'destructive' : 'default'} disabled={busy}>{busy ? tc('saving') : submitLabel ?? tc('save')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** A dialog that asks only for a reason (minimum length checked here and by the server). */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  submitLabel,
  min = 5,
  destructive,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  label?: string;
  submitLabel: string;
  min?: number;
  destructive?: boolean;
  onConfirm: (reason: string) => Promise<unknown>;
}) {
  const t = useT(text);
  const [reason, setReason] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const close = (next: boolean) => {
    if (!next) {
      setReason('');
      setFieldError(undefined);
      setError(null);
    }
    onOpenChange(next);
  };
  const submit = async () => {
    if (reason.trim().length < min) return setFieldError(t('minChars', { min }));
    setFieldError(undefined);
    setBusy(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
      close(false);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <FormDialog open={open} onOpenChange={close} title={title} description={description} submitLabel={submitLabel} busy={busy} error={error} onSubmit={submit} destructive={destructive}>
      <Field id="reason-dialog-text" label={label ?? t('reason')} error={fieldError}>
        <Textarea {...fieldProps('reason-dialog-text', fieldError)} rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} autoFocus />
      </Field>
    </FormDialog>
  );
}

/**
 * CC11: a doctor or nurse exports a patient's record as FHIR. The purpose is kept in the audit
 * log, and the patient sees the export in "Who viewed my record".
 */
export function FhirExportButton({ patientId, size = 'default' }: { patientId: string; size?: 'default' | 'sm' }) {
  const t = useT(text);
  const [open, setOpen] = useState(false);
  const [purpose, setPurpose] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const close = (next: boolean) => {
    if (!next) {
      setPurpose('');
      setFieldError(undefined);
      setError(null);
    }
    setOpen(next);
  };
  const submit = async () => {
    const p = purpose.trim();
    if (p.length < 5 || p.length > 200) return setFieldError(t('purposeLength'));
    setFieldError(undefined);
    setBusy(true);
    setError(null);
    try {
      const name = await downloadPatientRecord(patientId, p);
      toast.success(t('savedFile', { name }));
      close(false);
    } catch (err) {
      setError(errorText(err, t('exportFailed')));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Button type="button" variant="outline" size={size} className="h-11" onClick={() => setOpen(true)}>
        <FileDown aria-hidden /> {t('exportRecord')}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={close}
        title={t('exportTitle')}
        description={t('exportHint')}
        submitLabel={busy ? t('exporting') : t('export')}
        busy={busy}
        error={error}
        onSubmit={submit}
      >
        <Field id="fhir-purpose" label={t('purpose')} hint={t('purposeHint')} error={fieldError}>
          <Textarea {...fieldProps('fhir-purpose', fieldError, true)} rows={2} maxLength={200} value={purpose} onChange={(e) => setPurpose(e.target.value)} autoFocus />
        </Field>
      </FormDialog>
    </>
  );
}
