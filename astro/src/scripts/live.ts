// Replaces the build-time rates with today's, keeping them for an hour.
import { getGold, getRates, type Gold, type Rates } from '../lib/rates';

type Data = { at: number; rates: Rates; gold: Gold };
const KEY = 'askbd-rates';
let data: Promise<Data | null> | undefined;

export const load = () => (data ??= (async () => {
  try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.at < 36e5) return c as Data; } catch {}
  const rates = await getRates();
  if (!rates.live) return null; // Offline: the page keeps its dated build-time figures.
  const d = { at: Date.now(), rates, gold: await getGold(rates) };
  if (d.gold.live) try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
  return d;
})());

export async function live(bn: boolean) {
  const d = await load();
  if (!d) return;
  const dig = (s: string) => (bn ? s.replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[+x]) : s);
  const num = (v: number, dec: number) => dig(v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
  const all = (s: string) => document.querySelectorAll<HTMLElement>(s);
  // "USD:inv:2" is Taka per dollar to two places; "USD:per:6" is dollars per Taka.
  all('[data-fx]').forEach((e) => { const [c, k, dec] = e.dataset.fx!.split(':'); const r = d.rates.rates[c]; e.textContent = (k === 'inv' ? '৳ ' : '') + num(k === 'inv' ? 1 / r : r, +dec); });
  if (d.gold.live) all('[data-metal]').forEach((e) => { const [m, k, f, dec] = e.dataset.metal!.split(':'); const row = (d.gold as any)[m].find((x: any) => x.karat === k); e.textContent = '৳ ' + num(row[f], +dec); });
  const when = new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  all('[data-live]').forEach((e) => {
    const gold = e.dataset.live === 'gold';
    if (gold && !d.gold.live) return;
    e.textContent = (bn ? 'লাইভ, হালনাগাদ ' : 'Live, updated ') + when.format(gold ? d.gold.updated : d.rates.updated);
  });
}
