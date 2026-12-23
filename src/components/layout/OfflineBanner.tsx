'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import navText from '@/i18n/messages/nav';

// Shown while the browser says it has no connection (common on mobile data in Rwanda).
export default function OfflineBanner() {
  const t = useT(navText);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div className="flex items-start gap-2 border-b border-slate-300 bg-slate-800 px-4 py-2.5 text-sm text-white sm:px-6 lg:px-8" role="status">
      <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{t('offline')}</span>
    </div>
  );
}
