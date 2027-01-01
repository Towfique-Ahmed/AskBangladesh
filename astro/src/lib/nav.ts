import type { I18n } from './i18n';

/** Four cloths. Every page belongs to one, and wears its colour. */
export const GROUPS = [
  { id: 'land', cloth: 'green', en: 'Land', bn: 'ভূমি', motif: 'hill',
    note: ['Districts, rivers, peaks and the delta that made them.', 'জেলা, নদী, পাহাড় আর যে বদ্বীপ থেকে সবকিছুর জন্ম।'],
    items: [['map', 'Map'], ['districts', 'Districts'], ['geography', 'Geography'], ['mountains', 'Mountains'], ['rivers', 'Rivers'], ['thana', 'Thanas']] },
  { id: 'travel', cloth: 'indigo', en: 'Journeys', bn: 'ভ্রমণ', motif: 'boat',
    note: ['Where to go, when to go, and what the ride costs.', 'কোথায় যাবেন, কখন যাবেন, ভাড়া কত।'],
    items: [['travel', 'Travel'], ['transport', 'Transport']] },
  { id: 'today', cloth: 'red', en: 'Today', bn: 'আজ', motif: 'sun',
    note: ['The clock, the sun, the taka, the price of gold.', 'ঘড়ি, সূর্য, টাকা আর সোনার দর।'],
    items: [['time', 'Time'], ['sunrise-sunset', 'Sun Times'], ['currency', 'Currency'], ['gold', 'Gold'], ['calendar', 'Calendar'], ['news', 'News']] },
  { id: 'people', cloth: 'marigold', en: 'State & people', bn: 'রাষ্ট্র ও মানুষ', motif: 'lotus',
    note: ['Who runs it, where people study, work and pray.', 'কে চালায়, মানুষ কোথায় পড়ে, কাজ করে, প্রার্থনা করে।'],
    items: [['government', 'Government'], ['presidents', 'Presidents'], ['prime-ministers', 'Prime Ministers'], ['religion', 'Religion'], ['universities', 'Universities'], ['jobs', 'Jobs'], ['about', 'About BD']] },
] as const;

const FAMILY: Record<string, string> = { district: 'districts', division: 'districts' };
export const sectionOf = (path: string) => {
  const first = path.split('/')[0];
  const key = FAMILY[first] ?? first;
  return { key, group: GROUPS.find((g) => g.items.some(([p]) => p === key)) };
};
const LABEL_BN: Record<string, string> = { Mountains: 'পাহাড়', Rivers: 'নদী', Thanas: 'থানা', Calendar: 'ক্যালেন্ডার' };
export const navLabel = (i: I18n, label: string) => { const s = i.t(label); return i.bn && s === label ? LABEL_BN[label] ?? s : s; };
