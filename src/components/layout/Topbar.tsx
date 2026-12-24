'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import Link from 'next/link';
import { LogOut, Menu, UserRound, ChevronDown, Siren } from 'lucide-react';
import { useAuthHooks } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import NotificationBell from '@/components/notifications/NotificationBell';
import { NAV, activeItem } from './nav';
import { PortalLink } from '@/components/ui/PortalLink';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import { ThemeChoice, ThemeToggle } from '@/components/ui/ThemeToggle';
import { useT } from '@/i18n/I18nProvider';
import navText from '@/i18n/messages/nav';
import common from '@/i18n/messages/common';
import { useNavLabel } from './Sidebar';

export default function Topbar({ onMenu }: { onMenu?: () => void }) {
  const t = useT(navText);
  const tc = useT(common);
  const navLabel = useNavLabel();
  const { user, handleLogout } = useAuthHooks();
  const pathname = usePathname();
  const role = user?.userType === 'super_admin' ? 'admin' : user?.userType ?? '';
  const current = activeItem(NAV[role] ?? [], pathname);
  const title = current ? navLabel(current.href, current.name) : 'IsanoMed';
  const roleName = user?.userType === 'patient' ? t('userPatient') : user?.userType === 'sponsor' ? t('userSponsor') : t('roleStaff');

  const name = `${user?.profile?.firstName ?? ''} ${user?.profile?.lastName ?? ''}`.trim();
  const initials = useMemo(
    () => ((user?.profile?.firstName?.[0] ?? '') + (user?.profile?.lastName?.[0] ?? '')).toUpperCase() || 'U',
    [user],
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/70">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          onClick={onMenu}
          className="-ml-2 grid size-11 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          aria-label={tc('openMenu')}
        >
          <Menu className="size-5" aria-hidden />
        </button>

        <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{title}</h1>

        {user ? (
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {user.userType === 'patient' && pathname !== '/patient/emergency' ? (
              <Link
                href="/patient/emergency"
                aria-label={t('sosShortLabel')}
                title={t('sosShortLabel')}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <Siren className="size-4" aria-hidden /> {t('sosShort')}
              </Link>
            ) : null}
            <LanguageSwitch compact className="hidden sm:inline-flex" />
            <ThemeToggle className="hidden sm:grid" />
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger className="flex min-h-11 items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-semibold text-white">
                  {initials}
                </span>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-sm font-medium text-slate-900">{name || user.email}</span>
                  <span className="block text-xs text-muted-foreground">{roleName}</span>
                </span>
                <ChevronDown className="hidden size-4 text-slate-400 sm:block" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 rounded-2xl">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-medium text-slate-900">{name || tc('signedIn')}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="space-y-2 px-2 py-1.5 sm:hidden">
                  <LanguageSwitch compact />
                </div>
                <div className="px-2 py-1.5">
                  <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t('themeLabel')}</p>
                  <ThemeChoice />
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <PortalLink href={role === 'nurse' ? '/clinical/profile' : role === 'staff' ? '/facility' : `/${role}/profile`.replace('/sponsor/profile', '/sponsor')}>
                    <UserRound className="size-4" aria-hidden /> {tc('profile')}
                  </PortalLink>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-rose-600 focus:text-rose-600">
                  <LogOut className="size-4" aria-hidden /> {tc('signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </div>
    </header>
  );
}
