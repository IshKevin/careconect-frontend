'use client';

import Link from 'next/link';
import { ID_TYPES, type IdentityInput, type IdentityProblem } from '@/lib/billing';
import { DATA_USE_CONSENT_VERSION } from '@/lib/api/identity';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/identity';

// REG-1: registration asks for identification only (date of birth, sex, ID type and number) and the
// consent to data use with its version. Nothing about health: the doctor records that in a consultation.

const fieldClass =
  'h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';
const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200';

export const EMPTY_IDENTITY: IdentityInput = { dateOfBirth: '', sex: '', idType: 'national_id', idNumber: '' };

export const ID_TYPE_KEY: Record<string, 'idNational' | 'idPassport' | 'idRefugee' | 'idBirthCertificate'> = {
  national_id: 'idNational',
  passport: 'idPassport',
  refugee_id: 'idRefugee',
  birth_certificate: 'idBirthCertificate',
};

export const SEX_KEY: Record<string, 'sexMale' | 'sexFemale' | 'sexOther'> = { male: 'sexMale', female: 'sexFemale', other: 'sexOther' };

export function useIdentityProblemText() {
  const t = useT(text);
  return (p: IdentityProblem): string | null =>
    p === 'dob' ? t('errDob') : p === 'under16' ? t('under16') : p === 'sex' ? t('errSex') : p === 'idType' ? t('errIdType') : p === 'idNumber' ? t('errIdNumber') : null;
}

export function IdentityFields({
  value,
  onChange,
  idPrefix = 'id',
  child = false,
}: {
  value: IdentityInput;
  onChange: (next: IdentityInput) => void;
  idPrefix?: string;
  /** Registering a child: birth certificate first, no adult-only wording. */
  child?: boolean;
}) {
  const t = useT(text);
  const set = (key: keyof IdentityInput) => (e: { target: { value: string } }) => onChange({ ...value, [key]: e.target.value });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-dob`}>{t('dateOfBirth')} <span aria-hidden className="text-rose-600">*</span></label>
        <input id={`${idPrefix}-dob`} type="date" required className={fieldClass} value={value.dateOfBirth} onChange={set('dateOfBirth')} max={new Date().toISOString().slice(0, 10)} />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-sex`}>{t('sex')} <span aria-hidden className="text-rose-600">*</span></label>
        <select id={`${idPrefix}-sex`} required className={fieldClass} value={value.sex} onChange={set('sex')}>
          <option value="">{t('choose')}</option>
          {(['female', 'male', 'other'] as const).map((s) => <option key={s} value={s}>{t(SEX_KEY[s])}</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-idtype`}>{t('idType')} <span aria-hidden className="text-rose-600">*</span></label>
        <select id={`${idPrefix}-idtype`} required className={fieldClass} value={value.idType} onChange={set('idType')}>
          {(child ? ['birth_certificate', 'passport', 'national_id', 'refugee_id'] : ID_TYPES).map((k) => (
            <option key={k} value={k}>{t(ID_TYPE_KEY[k])}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-idnumber`}>{t('idNumber')} <span aria-hidden className="text-rose-600">*</span></label>
        <input id={`${idPrefix}-idnumber`} required autoComplete="off" className={fieldClass} value={value.idNumber} maxLength={40} onChange={set('idNumber')} />
        <p className="mt-1 text-xs text-muted-foreground">{value.idType === 'national_id' ? t('idNationalHint') : t('idUniqueHint')}</p>
      </div>
    </div>
  );
}

/** The data-use consent checkbox (version recorded with the date by the API). */
export function DataUseConsentBox({ checked, onChange, idPrefix = 'consent', forChild = false }: { checked: boolean; onChange: (v: boolean) => void; idPrefix?: string; forChild?: boolean }) {
  const t = useT(text);
  return (
    <label htmlFor={`${idPrefix}-datause`} className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/40 p-3 text-sm">
      <input id={`${idPrefix}-datause`} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--color-brand-600,#0f766e)]" checked={checked} onChange={(e) => onChange(e.target.checked)} required />
      <span>
        {forChild ? t('dataUseConsentChild') : t('dataUseConsent')}{' '}
        <Link href="/privacy" target="_blank" className="font-medium text-brand-700 underline underline-offset-2">{t('privacyNoticeLink', { version: DATA_USE_CONSENT_VERSION })}</Link>
      </span>
    </label>
  );
}
