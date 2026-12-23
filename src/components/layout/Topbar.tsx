'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { LogOut, Menu, UserRound, ChevronDown } from 'lucide-react';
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
    <header className="sticky top-0 z-40 border-b border-border bg-white/80 backdrop-blur-lg supports-[backdrop-filter]:bg-white/70">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          onClick={onMenu}
          className="-ml-2 grid size-11 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          aria-label={tc('openMenu')}
        >
          <Menu className="size-5" aria-hidden />
        </button>

        <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{title}</h1>

        {user ? (
          <div className="ml-auto flex items-center gap-2">
            <LanguageSwitch compact />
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
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-medium text-slate-900">{name || tc('signedIn')}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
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
