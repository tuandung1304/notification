export const DEFAULT_LOCALE = 'en';

export type Localized<T> = { [DEFAULT_LOCALE]: T } & Partial<Record<string, T>>;

export function localize<T>(messages: Localized<T>, locale?: string): T {
  if (locale) {
    const exact = messages[locale];
    if (exact) return exact;
    const base = messages[locale.split('-')[0]];
    if (base) return base;
  }
  return messages[DEFAULT_LOCALE];
}
