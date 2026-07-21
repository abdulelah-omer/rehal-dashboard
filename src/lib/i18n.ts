import en from '@/locales/en.json';

type Dict = Record<string, string>;
const dictionaries: Record<string, Dict> = { en };
let current = 'en';

export function setLocale(locale: string): void {
  if (dictionaries[locale]) current = locale;
}

/** t('nav.board') — falls back to the key so missing strings are visible. */
export function t(key: string): string {
  return dictionaries[current][key] ?? key;
}
