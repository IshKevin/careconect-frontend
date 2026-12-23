'use client';

import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import { DISTRICTS_BY_PROVINCE, PROVINCE_LABELS, RWANDA_PROVINCES, canonicalDistrict, type RwandaDistrict } from '@/lib/rwanda-locations';

const SELECT =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:opacity-50';

/** One of Rwanda's 30 districts, grouped by province. `emptyLabel` is the "none / any" choice. */
export function DistrictSelect({
  id,
  value,
  onChange,
  emptyLabel,
  required,
  disabled,
  className,
  'aria-label': ariaLabel,
}: {
  id?: string;
  value: string | null;
  onChange: (district: RwandaDistrict | null) => void;
  emptyLabel?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}) {
  const tc = useT(common);
  const current = canonicalDistrict(value);
  return (
    <select
      id={id}
      className={className ? `${SELECT} ${className}` : SELECT}
      value={current ?? ''}
      onChange={(e) => onChange(canonicalDistrict(e.target.value))}
      required={required}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      <option value="">{emptyLabel ?? tc('chooseDistrict')}</option>
      {RWANDA_PROVINCES.map((p) => (
        <optgroup key={p} label={PROVINCE_LABELS[p]}>
          {DISTRICTS_BY_PROVINCE[p].map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

/** Several districts (for example where a pharmacy delivers), as checkboxes grouped by province. */
export function DistrictChecklist({ value, onChange }: { value: RwandaDistrict[]; onChange: (districts: RwandaDistrict[]) => void }) {
  const chosen = new Set(value);
  const toggle = (d: RwandaDistrict, on: boolean) => {
    const next = new Set(chosen);
    if (on) next.add(d);
    else next.delete(d);
    onChange(RWANDA_PROVINCES.flatMap((p) => DISTRICTS_BY_PROVINCE[p].filter((x) => next.has(x))));
  };
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {RWANDA_PROVINCES.map((p) => (
        <fieldset key={p} className="space-y-1 rounded-lg border border-border p-3 text-sm">
          <legend className="px-1 text-xs font-medium text-muted-foreground">{PROVINCE_LABELS[p]}</legend>
          {DISTRICTS_BY_PROVINCE[p].map((d) => (
            <label key={d} className="flex items-center gap-2">
              <input type="checkbox" checked={chosen.has(d)} onChange={(e) => toggle(d, e.target.checked)} />
              {d}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
