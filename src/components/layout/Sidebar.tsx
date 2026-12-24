'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useAuthHooks } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useIsResponder } from '@/hooks/useEmergency';
import { NAV, NAV_TEXT_KEY, activeItem } from './nav';
import { useFeatures } from '@/hooks/usePlatform';
import { PORTAL } from '@/lib/portal';
import { PORTAL_NAME, allowedIn, homeIn, portalOfPath, portalUrl, type Portal } from '@/lib/portals';
import { useT } from '@/i18n/I18nProvider';
import navText from '@/i18n/messages/nav';
import common from '@/i18n/messages/common';

type NavKey = keyof typeof navText.en;
/** A menu name in the chosen language (English name for entries without a translation). */
export const useNavLabel = () => {
  const t = useT(navText);
  return (hrefOrLabel: string, fallback: string) => (NAV_TEXT_KEY[hrefOrLabel] ? t(NAV_TEXT_KEY[hrefOrLabel] as NavKey) : fallback);
};

const OTHER_PORTALS: { portal: Portal; key: NavKey }[] = [
  { portal: 'clinical', key: 'portalClinical' },
  { portal: 'facility', key: 'portalFacility' },
  { portal: 'admin', key: 'portalAdmin' },
];

const ROLE_LABEL: Record<string, NavKey> = {
  patient: 'rolePatient',
  sponsor: 'roleSponsor',
  doctor: 'portalClinical',
  nurse: 'portalClinical',
  staff: 'portalFacility',
  admin: 'portalAdmin',
  super_admin: 'portalAdmin',
};

const FOLD_KEY = 'isanomed.nav.folded';
const readFolded = (): Record<string, boolean> => {
  try {
    return JSON.parse(window.localStorage.getItem(FOLD_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
};

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT(navText);
  const label = useNavLabel();
  const { user } = useAuthHooks();
  const pathname = usePathname();
  const role = user?.userType === 'super_admin' ? 'admin' : user?.userType ?? '';
  const isResponder = useIsResponder();
  const { isOn } = useFeatures();
  // Folded groups, remembered on this device. Until read, groups use their default (only "More" folded).
  const [folded, setFolded] = useState<Record<string, boolean> | null>(null);
  useEffect(() => setFolded(readFolded()), []);
  // Only this portal's pages and the shared ones; the other portals the account can use are linked at the end.
  const here = (href: string) => {
    const owner = portalOfPath(href);
    return !owner || owner === PORTAL;
  };
  const groups = (NAV[role] ?? [])
    .map((g) => ({ ...g, items: g.items.filter((i) => here(i.href) && (!i.responderOnly || isResponder) && (!i.feature || isOn(i.feature))) }))
    .filter((g) => g.items.length > 0);
  const others = OTHER_PORTALS.filter((o) => o.portal !== PORTAL && allowedIn(o.portal, user?.userType));
  const current = activeItem(groups, pathname);

  const isFolded = (key: string, byDefault: boolean, hasActive: boolean) => {
    if (hasActive) return false; // the group holding the open page always shows it
    return folded?.[key] ?? byDefault;
  };
  const toggle = (key: string, now: boolean) => {
    const next = { ...(folded ?? readFolded()), [key]: !now };
    setFolded(next);
    try {
      window.localStorage.setItem(FOLD_KEY, JSON.stringify(next));
    } catch {
      /* private mode: not remembered */
    }
  };

  return (
    <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label={t('navigation')}>
      {groups.map((group, index) => {
        const key = `${role}:${group.label ?? index}`;
        const hasActive = group.items.some((i) => i.href === current?.href);
        const shut = group.label ? isFolded(key, !!group.collapsed, hasActive) : false;
        const listId = `nav-group-${index}`;
        const groupName = group.label ? label(group.label, group.label) : '';
        return (
          <div key={key}>
            {group.label ? (
              <button
                type="button"
                onClick={() => toggle(key, shut)}
                aria-expanded={!shut}
                aria-controls={listId}
                className="mb-1 flex min-h-9 w-full items-center gap-2 rounded-full px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="truncate">{groupName}</span>
                <ChevronDown aria-hidden className={cn('ml-auto size-3.5 shrink-0 transition-transform', shut ? '-rotate-90' : '')} />
              </button>
            ) : null}
            <ul id={listId} className={cn('space-y-0.5', shut ? 'hidden' : '')}>
              {group.items.map((item) => {
                const active = current?.href === item.href;
                const Icon = item.icon;
                const isSos = item.href === '/patient/emergency';
                const isAi = item.href === '/patient/ai';
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group flex min-h-11 items-center gap-3 rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-10',
                        active
                          ? 'bg-primary/10 text-brand-700 ring-1 ring-inset ring-primary/15'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                      )}
                    >
                      <span
                        className={cn(
                          'grid size-7 shrink-0 place-items-center rounded-full transition-colors',
                          isSos ? 'bg-rose-50 text-rose-600' : isAi ? 'bg-violet-50 text-violet-600' : active ? 'bg-primary text-primary-foreground' : 'text-slate-400 group-hover:text-slate-600',
                        )}
                      >
                        <Icon aria-hidden className="size-4" />
                      </span>
                      <span className="truncate">{label(item.href, item.name)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {others.length > 0 ? (
        <div>
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{t('otherPortals')}</p>
          <ul className="space-y-0.5">
            {others.map((o) => (
              <li key={o.portal}>
                <a
                  href={portalUrl(o.portal, homeIn(o.portal, user?.userType))}
                  title={PORTAL_NAME[o.portal]}
                  className="flex min-h-11 items-center gap-3 rounded-full px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:min-h-10"
                >
                  <span className="truncate">{t(o.key)}</span>
                  <span className="ml-auto text-xs text-slate-400" aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}

function SidebarFooter() {
  const tc = useT(common);
  const { supportEmail } = useAppConfig();
  return (
    <div className="border-t border-sidebar-border p-4">
      <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-violet-50 p-3 ring-1 ring-brand-100">
        <p className="text-xs font-semibold text-brand-800">{tc('needHelp')}</p>
        <p className="mt-0.5 text-xs text-slate-500">
          <a href={`mailto:${supportEmail}`} className="font-medium text-brand-700 hover:underline">
            {tc('writeTo', { email: supportEmail })}
          </a>
        </p>
      </div>
    </div>
  );
}

/** Desktop: fixed column. Mobile: slide-in drawer controlled by the dashboard layout. */
export default function Sidebar({ open = false, onClose }: { open?: boolean; onClose?: () => void }) {
  const t = useT(navText);
  const tc = useT(common);
  const { user } = useAuthHooks();
  const pathname = usePathname();
  const subtitle = t(ROLE_LABEL[user?.userType ?? ''] ?? 'welcome');

  // Close the drawer when the route changes.
  useEffect(() => {
    onClose?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar/80 backdrop-blur lg:flex">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <Logo href={homeIn(PORTAL, user?.userType)} subtitle={subtitle} />
        </div>
        <NavList />
        <SidebarFooter />
      </aside>

      {/* Mobile drawer */}
      <div className={cn('fixed inset-0 z-50 lg:hidden', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
        <div
          className={cn('absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity', open ? 'opacity-100' : 'opacity-0')}
          onClick={onClose}
        />
        <aside
          className={cn(
            'absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col rounded-r-3xl bg-sidebar shadow-xl transition-transform duration-200',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
          role="dialog"
          aria-modal="true"
          aria-label={t('navigation')}
        >
          <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
            <Logo subtitle={subtitle} />
            <button onClick={onClose} className="grid size-11 place-items-center rounded-full text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={tc('closeMenu')}>
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <NavList onNavigate={onClose} />
          <SidebarFooter />
        </aside>
      </div>
    </>
  );
}
