/** Currency and gold: live feeds with a fallback. Shared by the build and the browser. */
import services from '../data/services.json';

export const currencies = services.currencies as Record<string, { name: string; symbol: string; flag: string }>;
export const units = services.units as Record<string, { label: string; grams: number }>;
export const BHORI = 11.6638038;
const OZ = 31.1034768;

export type Rates = { rates: Record<string, number>; live: boolean; updated: number };
export type Metal = { karat: string; label: string; purity: number; bhori: number; gram: number; ana: number; ounce: number };
export type Gold = { gold: Metal[]; silver: Metal[]; live: boolean; updated: number };

const KARATS = [['22K', '22 Karat', 91.6], ['21K', '21 Karat', 87.5], ['18K', '18 Karat', 75], ['SD', 'Traditional', 58]] as const;
const FALLBACK = { gold: [215000, 205300, 175900, 145200], silver: [3150, 3010, 2580, 1990] };

const json = async (url: string) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};

export async function getRates(): Promise<Rates> {
  const fallback = services.fallbackRates as Record<string, number>;
  try {
    const j = await json('https://open.er-api.com/v6/latest/BDT');
    const rates: Record<string, number> = { ...fallback };
    for (const c of Object.keys(currencies)) if (j.rates[c] > 0) rates[c] = j.rates[c];
    return { rates, live: true, updated: j.time_last_update_unix * 1000 };
  } catch {
    return { rates: fallback, live: false, updated: Date.now() };
  }
}

const board = (perBhori: number[], silver: boolean): Metal[] =>
  KARATS.map(([karat, base, purity], i) => {
    const bhori = perBhori[i], gram = bhori / BHORI;
    const label = karat === 'SD' ? (silver ? 'Traditional Silver' : 'Traditional (Sanatan)') : base + (silver ? ' Silver' : ' (Hallmark)');
    return { karat, label, purity, bhori, gram, ana: bhori / 16, ounce: gram * OZ };
  });

/** Spot price converted to Taka per bhori, plus the usual local retail premium. */
const fromSpot = (usdPerOz: number, usdPerBdt: number, premium: number) =>
  KARATS.map(([, , purity]) => Math.round(((usdPerOz / OZ / usdPerBdt) * (purity / 100) * BHORI * premium) / 10) * 10);

export async function getGold(rates: Rates): Promise<Gold> {
  try {
    const [au, ag] = await Promise.all(['XAU', 'XAG'].map((m) => json('https://api.gold-api.com/price/' + m)));
    if (!(au.price > 0) || !(ag.price > 0)) throw new Error('no price');
    return { gold: board(fromSpot(au.price, rates.rates.USD, 1.09), false), silver: board(fromSpot(ag.price, rates.rates.USD, 1.15), true), live: true, updated: Date.now() };
  } catch {
    return { gold: board(FALLBACK.gold, false), silver: board(FALLBACK.silver, true), live: false, updated: Date.now() };
  }
}
