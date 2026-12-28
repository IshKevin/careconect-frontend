'use client';

import { ShieldCheck } from 'lucide-react';
import { AiChip } from '@/components/ai/AiChip';
import { planNotice, type TreatmentRequest } from '@/lib/api/isano';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/isano';

/**
 * "A doctor is checking the plan Isano prepared": while a request is open and the engine prepared a
 * plan. Never a medicine name before a doctor has signed.
 */
export function PlanNotice({ request, compact = false }: { request: Pick<TreatmentRequest, 'status' | 'plan'>; compact?: boolean }) {
  const t = useT(text);
  const notice = planNotice(request);
  if (!notice) return null;
  const line = 'key' in notice ? t(notice.key) : notice.text;
  return (
    <div className="flex items-start gap-3 rounded-xl bg-gradient-to-r from-brand-50 to-violet-50 px-3 py-2.5 ring-1 ring-inset ring-violet-200" role="status">
      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet-700" aria-hidden />
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold text-violet-900">{line}</p>
        {!compact ? <p className="text-xs text-violet-900/80">{t('planHint')}</p> : null}
        <AiChip short={compact} />
      </div>
    </div>
  );
}
