'use client';

import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/aiHub';

/** Worn by everything AI produced for a patient: "AI · Made with AI — a clinician checks it". */
export function AiChip({ className, short = false }: { className?: string; short?: boolean }) {
  const t = useT(text);
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full bg-gradient-to-r from-brand-50 to-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-200',
        className,
      )}
      title={t('chip')}
    >
      <Sparkles className="size-3.5 shrink-0" aria-hidden />
      <span className="font-semibold">{t('chipShort')}</span>
      {short ? <span className="sr-only">{t('chip')}</span> : <span className="truncate">· {t('chip')}</span>}
    </span>
  );
}
