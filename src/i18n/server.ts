import { cookies, headers } from 'next/headers';
import { DEFAULT_LANG, LANG_COOKIE, isLang, type Lang } from './types';

/** The first language for a request: the saved choice, else the browser's language if rw or fr, else Kinyarwanda. */
export async function requestLang(): Promise<{ lang: Lang; chosen: boolean }> {
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(saved)) return { lang: saved, chosen: true };
  const accept = ((await headers()).get('accept-language') ?? '').toLowerCase();
  for (const part of accept.split(',')) {
    const code = part.trim().slice(0, 2);
    if (code === 'rw' || code === 'fr') return { lang: code, chosen: false };
    if (code === 'en') break;
  }
  return { lang: DEFAULT_LANG, chosen: false };
}
