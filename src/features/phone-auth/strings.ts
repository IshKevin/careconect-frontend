'use client';

// Rwanda access: every text of phone sign-in, sign-up by phone and reset by SMS lives in the `auth`
// dictionary (src/i18n/messages/auth) in Kinyarwanda, French and English. This hook gives it the old shape.
import { useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';
import common from '@/i18n/messages/common';

type Plain = Omit<Record<keyof typeof auth.en, string>, 'codeSent' | 'registerIntro' | 'wrongPortal'>;
export type PhoneAuthText = Plain & {
  codeSent: (sentTo: string, minutes: number) => string;
  registerIntro: (phone: string) => string;
  wrongPortal: (host: string) => string;
  errGeneric: string;
  continue: string;
  signIn: string;
};

export function usePhoneAuthText(): PhoneAuthText {
  const t = useT(auth);
  const tc = useT(common);
  const plain = Object.fromEntries(Object.keys(auth.en).map((k) => [k, t(k as keyof typeof auth.en)])) as Plain;
  return {
    ...plain,
    codeSent: (sentTo, minutes) => t('codeSent', { sentTo, minutes }),
    registerIntro: (phone) => t('registerIntro', { phone }),
    wrongPortal: (host) => t('wrongPortal', { host }),
    errGeneric: tc('errorGeneric'),
    continue: tc('continue'),
    signIn: tc('signIn'),
  };
}
