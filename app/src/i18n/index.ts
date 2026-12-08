/**
 * Minimal i18n. All user-facing strings live in en.json (Greek el.json comes next, same keys).
 * The language will follow the device; for this first slice only English ships.
 */
import en from './en.json';

export type StringKey = keyof typeof en;

const dictionaries: Record<string, Record<string, string>> = { en };
let current: Record<string, string> = en;

export function setLanguage(lang: string) {
  current = dictionaries[lang] ?? en;
}

/** Translate `key`, replacing `{{name}}` placeholders with `vars`. */
export function t(key: StringKey, vars?: Record<string, string | number>): string {
  const template = current[key] ?? en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) =>
    name in vars ? String(vars[name]) : `{{${name}}}`,
  );
}

/** Translate a dynamic key (e.g. a default exercise name), or return `fallback`. */
export function tMaybe(key: string, fallback: string): string {
  return current[key] ?? (en as Record<string, string>)[key] ?? fallback;
}

type PluralBase<K> = K extends `${infer B}.one` ? B : never;
export type PluralKey = PluralBase<StringKey>;

/** Plural strings: `<key>.one` / `<key>.other` (Greek uses the same two forms). */
export function tn(key: PluralKey, count: number, vars?: Record<string, string | number>): string {
  const form = (count === 1 ? `${key}.one` : `${key}.other`) as StringKey;
  return t(form, { count, ...vars });
}
