'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import { PortalLink } from '@/components/ui/PortalLink';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import { useT } from '@/i18n/I18nProvider';
import site from '@/i18n/messages/site';
import common from '@/i18n/messages/common';

// Public site header (landing page).
export default function Header() {
  const t = useT(site);
  const tc = useT(common);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const links = [
    { href: '/#features', label: t('navFeatures') },
    { href: '/#how-it-works', label: t('navHow') },
    { href: '/#for-you', label: t('navForYou') },
    { href: '/#contact', label: t('navContact') },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all',
        scrolled ? 'border-b border-border bg-white/90 backdrop-blur-lg' : 'bg-transparent',
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        {t('skipToContent')}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label={t('mainNav')}>
          {links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitch compact className="sm:hidden" />
          <LanguageSwitch className="hidden sm:inline-flex" />
          <div className="hidden items-center gap-2 lg:flex">
            <Button asChild variant="ghost">
              <Link href="/login">{tc('signIn')}</Link>
            </Button>
            <Button asChild>
              <PortalLink href="/register">{t('getStarted')}</PortalLink>
            </Button>
          </div>
          <button
            className="grid size-11 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? tc('closeMenu') : tc('openMenu')}
            aria-expanded={open}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-white px-4 pb-4 pt-2 lg:hidden">
          <nav className="flex flex-col" aria-label={tc('menu')}>
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button asChild variant="outline">
              <Link href="/login">{tc('signIn')}</Link>
            </Button>
            <Button asChild>
              <PortalLink href="/register">{t('getStarted')}</PortalLink>
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
