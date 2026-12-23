import Link from 'next/link';
import { Smartphone } from 'lucide-react';
import { Notice, PageHeader, Section } from '@/components/dashboard/common';

// Some patient features are only in the IsanoMed mobile app. Notices sent by email can still link
// here, so these pages say where to find the feature instead of showing "page not found".

export function InMobileApp({ title, description, items, related }: {
  title: string;
  description: string;
  items: string[];
  related?: { href: string; label: string }[];
}) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <Section title="Open the IsanoMed mobile app">
        <div className="space-y-3 text-sm text-slate-700">
          <p className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-brand-600" aria-hidden />
            This is in the mobile app. Sign in there with the same account.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            {items.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </div>
      </Section>
      {related?.length ? (
        <Notice tone="info">
          On this website you can still see{' '}
          {related.map((r, i) => (
            <span key={r.href}>
              {i ? (i === related.length - 1 ? ' and ' : ', ') : ''}
              <Link href={r.href} className="font-medium text-brand-600 hover:underline">{r.label}</Link>
            </span>
          ))}
          .
        </Notice>
      ) : null}
    </div>
  );
}
