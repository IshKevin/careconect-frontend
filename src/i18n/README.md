# Text in three languages (Kinyarwanda, French, English)

Every word the website shows comes from a dictionary here. Nothing is written directly in a page.

## Layout

    src/i18n/
      types.ts            Lang ('rw' | 'fr' | 'en'), Dict<T>, Messages<T>
      I18nProvider.tsx    useI18n() (lang, setLang), useT(messages), LangBoundary
      useLanguage.tsx     useChangeLanguage() (also saves a patient's preference), LanguagePreferenceSync
      server.ts           requestLang(): first language of a request (cookie, browser, Kinyarwanda)
      runtime.ts          currentLang(), translate() for plain functions outside components
      format.ts           formatDate, formatTime, formatDateTime, formatRwf, formatNumber, monthAndDay, weekdayShort
      messages/<namespace>/
        en.ts             English: the source; its keys are the key set of the namespace
        rw.ts             Kinyarwanda (DRAFT, must have exactly the keys of en.ts)
        fr.ts             French (DRAFT, same keys)
        index.ts          export default { en, rw, fr } satisfies Messages<typeof en>

One namespace per page or component group (e.g. `patientHome`, `appointments`, `phoneAuth`). Shared words
(Save, Cancel, Loading…, Retry) are in `common`; status words for StatusBadge in `status`; menu names in `nav`.

## Using it

```tsx
'use client';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/patientHome';
import common from '@/i18n/messages/common';

const t = useT(text);
const tc = useT(common);
<h2>{t('greetingMorning', { name: firstName })}</h2>
<Button>{tc('save')}</Button>
```

Outside components: `translate(text, 'key', vars)` from `@/i18n/runtime`.
Dates and money: always the helpers in `@/i18n/format` (they follow the chosen language and Rwanda time);
never `toLocaleString`, `toLocaleDateString` or date-fns `format` for text people read.

## Rules

- en.ts: `const en = { key: 'Text', … }; export default en;` Flat keys (no nesting), camelCase, values are strings.
- rw.ts / fr.ts start with the DRAFT banner (see any existing file), then
  `import type en from './en'; import type { Dict } from '../../types'; const rw: Dict<typeof en> = { … }; export default rw;`
  so TypeScript refuses a missing or extra key.
- Placeholders are `{name}` and must be the same in all three languages (`npm run i18n:check` tests this).
- Whole sentences: never build a sentence from pieces (word order differs between languages). Use one
  key with placeholders instead. No plural tricks: write "Appointments: {count}" rather than "{count} appointment(s)".
- Keep numbers, 912, RWF, MoMo, Airtel Money, Mutuelle, IsanoMed and email addresses unchanged.
- Kinyarwanda: simple, respectful everyday words (ivuriro, muganga, imiti, isuzuma, ubwishingizi, gahunda).
  French: the French used in Rwanda.
- Text from the server (names, notes, clinical content, health articles) is shown as it comes.
