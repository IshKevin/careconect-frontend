'use client';

import { use, useCallback } from 'react';
import { AuthShell } from '@/components/Auth/AuthShell';
import { PaymentReturn } from '@/components/payments/PaymentReturn';
import { payLinkStatusPath } from '@/lib/api/pay-link';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/payLink';

// Pesapal sends the payer back here after a pay link checkout (no sign-in needed).
export default function PayLinkReturnPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const t = useT(text);
  const statusPath = useCallback((referenceId: string) => payLinkStatusPath(token, referenceId), [token]);
  return (
    <AuthShell title={t('title')}>
      <PaymentReturn backHref={`/pay/${encodeURIComponent(token)}`} backLabel={t('backToPayment')} statusPath={statusPath} />
    </AuthShell>
  );
}
