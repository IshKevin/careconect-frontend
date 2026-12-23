'use client';

import Link from 'next/link';
import { Logo } from './Logo';
import { PortalLink } from '@/components/ui/PortalLink';
import { useT } from '@/i18n/I18nProvider';
import site from '@/i18n/messages/site';
import common from '@/i18n/messages/common';

// Public site footer (landing page).
export default function Footer() {
  const t = useT(site);
  const tc = useT(common);
  const year = new Date().getFullYear();
  const item = 'inline-block py-1.5 hover:text-slate-900';
  return (
    <footer id="contact" className="border-t border-border bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">{t('footerAbout')}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{t('footerProduct')}</h3>
          <ul className="mt-4 space-y-1 text-sm text-slate-600">
            <li><a href="#features" className={item}>{t('navFeatures')}</a></li>
            <li><a href="#how-it-works" className={item}>{t('navHow')}</a></li>
            <li><PortalLink href="/register" className={item}>{t('createAccount')}</PortalLink></li>
            <li><Link href="/login" className={item}>{tc('signIn')}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{t('footerContact')}</h3>
          <ul className="mt-4 space-y-1 text-sm text-slate-600">
            <li><a href="mailto:support@isanomed.org" className={item}>support@isanomed.org</a></li>
            <li className="py-1.5">{t('location')}</li>
            <li className="py-1.5 text-xs font-medium text-rose-700">{t('emergencyShort')}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>{t('rights', { year })}</p>
          <div className="flex gap-5">
            <Link href="/terms" className="inline-block py-2 hover:text-slate-700">{tc('terms')}</Link>
            <Link href="/privacy" className="inline-block py-2 hover:text-slate-700">{tc('privacy')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
