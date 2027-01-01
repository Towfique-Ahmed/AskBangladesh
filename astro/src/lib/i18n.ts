import dict from '../data/bn.json';

export type Lang = 'en' | 'bn';
const bnDict = dict as Record<string, string>;

const BN = '০১২৩৪৫৬৭৮৯';
export const bnDigits = (s: string | number) => String(s).replace(/[0-9]/g, (d) => BN[+d]);

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];

const SEASON: Record<string, string> = {
  Jan: 'জানু', Feb: 'ফেব্রু', Mar: 'মার্চ', Apr: 'এপ্রিল', May: 'মে', Jun: 'জুন', Jul: 'জুলাই', Aug: 'আগস্ট',
  Sep: 'সেপ্টেম্বর', Oct: 'অক্টোবর', Nov: 'নভেম্বর', Dec: 'ডিসেম্বর', 'Year-round': 'সারা বছর',
};

const SOURCE: [string, string][] = [
  ['reporting by ', 'প্রতিবেদন: '], ['reports from ', 'প্রতিবেদন: '], ['market data from ', 'বাজার তথ্য: '],
  [' and other Bangladeshi outlets', ' ও অন্যান্য বাংলাদেশি সংবাদমাধ্যম'], [' and wire services', ' ও সংবাদ সংস্থা'],
  [' and other outlets', ' ও অন্যান্য সংবাদমাধ্যম'], ['Bangladeshi and international outlets', 'বাংলাদেশি ও আন্তর্জাতিক সংবাদমাধ্যম'],
  [' and a research-tracking site', ' ও একটি গবেষণা-ট্র্যাকিং সাইট'], ['a mid-year 2026 startup investment report', '২০২৬ সালের অর্ধবার্ষিক স্টার্টআপ বিনিয়োগ প্রতিবেদন'],
  [' and ', ' ও '], [' to ', ' থেকে '],
];

/** Everything a template needs to speak one language. */
export function i18n(lang: Lang) {
  const bn = lang === 'bn';
  /** Translate a UI string; English when no translation exists. */
  const t = (en: string) => (bn ? bnDict[en] ?? en : en);
  const tf = (en: string, ...args: (string | number)[]) => {
    let i = 0;
    return t(en).replace(/%(?:(\d+)\$)?([s%])/g, (_, pos, k) => (k === '%' ? '%' : String(args[pos ? +pos - 1 : i++] ?? '')));
  };
  /** Translate, then drop the emoji the old headings started with. */
  const tx = (en: string) => t(en).replace(/^[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]+\s*/u, '');
  /** Inline pair, for strings that are new in this version. */
  const l = (en: string, b: string) => (bn ? b : en);
  const d = (s: string | number) => (bn ? bnDigits(s) : String(s));
  const n = (v: number, dec = 0) => d(v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
  const compact = (v: number) => {
    if (bn && v >= 1e5) return v >= 1e7 ? n(v / 1e7, 2) + ' কোটি' : n(v / 1e5, 1) + ' লাখ';
    const r = (x: number, p: number) => String(+x.toFixed(p));
    return d(v >= 1e9 ? r(v / 1e9, 2) + ' B' : v >= 1e6 ? r(v / 1e6, 2) + ' M' : v >= 1e3 ? r(v / 1e3, 1) + ' K' : r(v, 0));
  };
  /** A record's field in this language ("desc_bn" when it exists). */
  const f = (item: any, key: string): any => {
    const b = item?.[key + '_bn'];
    return bn && b && b.length ? b : item?.[key] ?? '';
  };
  const name = (item: any): string => (bn ? item.name_bn || item.bn || item.name : item.name);
  /** The same name in the other script, for pairing. */
  const other = (item: any): string => (bn ? item.name : item.name_bn || item.bn || '');
  const url = (path = '') => (bn ? '/bn' + (path ? '/' + path : '') : '/' + path);
  const date = (iso: string) => {
    const [y, m, day] = iso.split('-').map(Number);
    return d([day, (bn ? MONTHS_BN : MONTHS_EN)[m - 1], y].filter(Boolean).join(' '));
  };
  /** Long date from a Date already shifted to Dhaka wall-clock UTC fields. */
  const longDate = (x: Date) =>
    `${(bn ? DAYS_BN : DAYS_EN)[x.getUTCDay()]}, ${d(x.getUTCDate())} ${(bn ? MONTHS_BN : MONTHS_EN)[x.getUTCMonth()]} ${d(x.getUTCFullYear())}`;
  const month = (i: number) => (bn ? MONTHS_BN : MONTHS_EN)[i];
  const season = (s: string) => (bn ? bnDigits(s.replace(/Year-round|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/g, (k) => SEASON[k])) : s);
  const coords = (lat: number, lon: number, dec = 4) => (bn ? bnDigits(`${lat.toFixed(dec)}°উ, ${lon.toFixed(dec)}°পূ`) : `${lat.toFixed(dec)}°N, ${lon.toFixed(dec)}°E`);
  const source = (s: string) => {
    if (!bn) return s;
    let o = s;
    for (const [a, b] of SOURCE) o = o.split(a).join(b);
    MONTHS_EN.forEach((m, i) => (o = o.split(m).join(MONTHS_BN[i])));
    return bnDigits(o);
  };
  return { lang, bn, t, tf, tx, l, d, n, compact, f, name, other, url, date, longDate, month, season, coords, source };
}
export type I18n = ReturnType<typeof i18n>;

/** Lower-case the first letter for use mid-sentence, unless the phrase opens with a proper name ("Kaptai Lake"). */
export const lcfirst = (s: string) => (/^\S+ [a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
export const rtrimDot = (s: string) => s.replace(/[.।]+$/, '');

/** "Cox's Bazar" -> "coxs-bazar". Must stay stable: it defines every URL. */
export const slug = (s: string) =>
  s.replace(/[’'`]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'item';

/** getStaticPaths for a page that exists once per language. */
export const langPaths = () => [
  { params: { lang: undefined }, props: { lang: 'en' as Lang } },
  { params: { lang: 'bn' }, props: { lang: 'bn' as Lang } },
];
/** ...and for a detail page per item per language. */
export const itemPaths = <T,>(items: T[], toSlug: (i: T) => string) =>
  langPaths().flatMap((p) => items.map((item) => ({ params: { ...p.params, slug: toSlug(item) }, props: { ...p.props, item } })));
