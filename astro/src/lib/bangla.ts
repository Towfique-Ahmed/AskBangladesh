/** Bangla calendar as revised for Bangladesh in 2019 (1426 BS): six months of 31 days, Falgun 29 or 30, the rest 30. */
export const BN_MONTHS = [
  { en: 'Boishakh', bn: 'বৈশাখ', days: 31, start: '04-14' }, { en: 'Joishtho', bn: 'জ্যৈষ্ঠ', days: 31, start: '05-15' },
  { en: 'Asharh', bn: 'আষাঢ়', days: 31, start: '06-15' }, { en: 'Shrabon', bn: 'শ্রাবণ', days: 31, start: '07-16' },
  { en: 'Bhadro', bn: 'ভাদ্র', days: 31, start: '08-16' }, { en: 'Ashwin', bn: 'আশ্বিন', days: 31, start: '09-16' },
  { en: 'Kartik', bn: 'কার্তিক', days: 30, start: '10-17' }, { en: 'Ogrohayon', bn: 'অগ্রহায়ণ', days: 30, start: '11-16' },
  { en: 'Poush', bn: 'পৌষ', days: 30, start: '12-16' }, { en: 'Magh', bn: 'মাঘ', days: 30, start: '01-15' },
  { en: 'Falgun', bn: 'ফাল্গুন', days: 29, start: '02-14', leap: true }, { en: 'Choitro', bn: 'চৈত্র', days: 30, start: '03-15' },
];
export const SEASONS = [
  { en: 'Grishmo', bn: 'গ্রীষ্ম', gloss: 'Summer. The hottest months, above 35 °C.', noteBn: 'সবচেয়ে গরম সময়, তাপমাত্রা ৩৫ ডিগ্রির ওপরে।' },
  { en: 'Borsha', bn: 'বর্ষা', gloss: 'Monsoon. Heavy rain and swelling rivers.', noteBn: 'প্রবল বৃষ্টি, ভরা নদী।' },
  { en: 'Shorot', bn: 'শরৎ', gloss: 'Autumn. Clear skies and kash flowers.', noteBn: 'পরিষ্কার আকাশ আর কাশফুল।' },
  { en: 'Hemonto', bn: 'হেমন্ত', gloss: 'Late autumn. Harvest and Nabanna.', noteBn: 'ধান কাটা আর নবান্ন।' },
  { en: 'Sheet', bn: 'শীত', gloss: 'Winter. Cool, dry, foggy mornings.', noteBn: 'ঠান্ডা, শুকনো, কুয়াশার সকাল।' },
  { en: 'Boshonto', bn: 'বসন্ত', gloss: 'Spring. Flowers, and Pohela Falgun.', noteBn: 'ফুল আর পহেলা ফাল্গুন।' },
];
/** Bangla day, month index and year for a date whose UTC fields hold the wall-clock date. */
export function bangla(x: Date) {
  const y = x.getUTCFullYear(), day = Date.UTC(y, x.getUTCMonth(), x.getUTCDate());
  const from = day >= Date.UTC(y, 3, 14) ? y : y - 1, g = from + 1, leap = (g % 4 === 0 && g % 100 !== 0) || g % 400 === 0;
  let n = Math.round((day - Date.UTC(from, 3, 14)) / 864e5), m = 0;
  for (;;) { const len = BN_MONTHS[m].days + (BN_MONTHS[m].leap && leap ? 1 : 0); if (n < len) return { d: n + 1, m, y: from - 593 }; n -= len; m++; }
}
