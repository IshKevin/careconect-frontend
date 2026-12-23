'use client';

import { useState } from 'react';
import { AuthForm } from './AuthForm';
import { PhoneSignIn } from './PhoneSignIn';
import { usePhoneAuthText } from '@/features/phone-auth/strings';
import { cn } from '@/lib/utils';

// Patient and sponsor sign-in: mobile number first (many people have no email), email as the alternative.
export function AppSignIn() {
  const T = usePhoneAuthText();
  const [tab, setTab] = useState<'phone' | 'email'>('phone');
  return (
    <div className="space-y-5">
      <div role="tablist" className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        {(['phone', 'email'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              'h-11 rounded-lg text-sm font-medium transition',
              tab === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {value === 'phone' ? T.tabPhone : T.tabEmail}
          </button>
        ))}
      </div>
      {tab === 'phone' ? <PhoneSignIn /> : <AuthForm type="login" />}
    </div>
  );
}
