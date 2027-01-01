// Everything the static pages need from the browser. Each part does nothing when its markup is absent.
import { arcPath, arcPoint, dhaka, solar, sunTimes } from '../lib/sun';
import { live } from './live';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const root = document.documentElement;
const bn = root.lang === 'bn';
const dig = (s: string | number) => (bn ? String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]) : String(s));
const p2 = (n: number) => String(n).padStart(2, '0');
const longDate = (d: Date) => new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);

/* theme, menu, search dialog */
$('[data-theme-toggle]')?.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
  try { localStorage.setItem('askbd-theme', dark ? 'dark' : 'light'); } catch {}
});
const nav = $('#nav')!, burger = $('[data-burger]');
burger?.addEventListener('click', () => burger.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
document.addEventListener('click', (e) => { if (!nav.contains(e.target as Node)) $$('details[open]', nav).forEach((d) => d.removeAttribute('open')); });
const dlg = $<HTMLDialogElement>('dialog.find')!;
const openFind = () => { if (!dlg.open) dlg.showModal(); $('input', dlg)?.focus(); };
$('[data-find]')?.addEventListener('click', openFind);
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $$('details[open]', nav).forEach((d) => { d.removeAttribute('open'); $('summary', d)?.focus(); });
  if (e.key === '/' && !e.metaKey && !e.ctrlKey && !(e.target as Element).closest('input,select,textarea')) { e.preventDefault(); openFind(); }
});

/* search */
import('./search').then((m) => $$('[data-search]').forEach((b) => m.attach(b)));

/* clocks */
const clocks = $$('[data-clock]'), dates = $$('[data-date]'), zones = $$('[data-zone]'), hands = $$('[data-hand]'), counts = $$('[data-until]');
const fmt = new Map(zones.map((z) => [z, new Intl.DateTimeFormat('en-GB', { timeZone: z.dataset.zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })]));
const days = new Map(zones.map((z) => [z, new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { timeZone: z.dataset.zone, weekday: 'long' })]));
function tick() {
  const now = dhaka(), h = now.getUTCHours(), m = now.getUTCMinutes(), s = now.getUTCSeconds();
  clocks.forEach((c) => (c.textContent = dig(`${p2(h)}:${p2(m)}${c.dataset.clock === 's' ? ':' + p2(s) : ''}`)));
  dates.forEach((d) => (d.textContent = longDate(dhaka(Date.now() + 864e5 * +(d.dataset.date || 0)))));
  zones.forEach((z) => { z.textContent = dig(fmt.get(z)!.format(Date.now())); z.nextElementSibling!.textContent = days.get(z)!.format(Date.now()); });
  const turn: Record<string, number> = { h: (h % 12) * 30 + m / 2, m: m * 6, s: s * 6 };
  hands.forEach((x) => x.setAttribute('transform', `rotate(${turn[x.dataset.hand!]})`));
  counts.forEach((c) => {
    // Recurs every year at midnight in Dhaka.
    const [mo, d] = c.dataset.until!.split('-').map(Number);
    let at = Date.UTC(now.getUTCFullYear(), mo - 1, d) - 216e5;
    if (at < Date.now()) at = Date.UTC(now.getUTCFullYear() + 1, mo - 1, d) - 216e5;
    const left = Math.floor((at - Date.now()) / 1000);
    c.textContent = dig(`${Math.floor(left / 86400)}${bn ? ' দিন ' : 'd '}${p2(Math.floor(left / 3600) % 24)}:${p2(Math.floor(left / 60) % 60)}:${p2(left % 60)}`);
  });
}
if (clocks.length + dates.length + zones.length + hands.length + counts.length) { tick(); setInterval(tick, 1000); }

/* sun */
function sun() {
  $$('[data-sun]').forEach((el) => {
    const [lat, lon] = el.dataset.sun!.split(',').map(Number), now = dhaka(), s = solar(lat, lon, now), h = now.getUTCHours() + now.getUTCMinutes() / 60;
    const t: any = sunTimes(lat, lon, now), t1: any = sunTimes(lat, lon, dhaka(Date.now() + 864e5));
    $$('[data-k]', el).forEach((k) => (k.textContent = dig(t[k.dataset.k!])));
    $$('[data-k1]', el).forEach((k) => (k.textContent = dig(t1[k.dataset.k1!])));
    const disc = $('[data-disc]', el);
    if (disc) { const [x, y] = arcPoint(s.altitude(h), h); disc.setAttribute('cx', x.toFixed(1)); disc.setAttribute('cy', y.toFixed(1)); $('[data-arc]', el)!.setAttribute('d', arcPath(s)); }
  });
}
if ($('[data-sun]')) { sun(); setInterval(sun, 60_000); }
$<HTMLSelectElement>('[data-goto]')?.addEventListener('change', (e) => (location.href = (e.target as HTMLSelectElement).value));

/* list filter */
const filter = $('[data-filter]');
if (filter) {
  const input = $<HTMLInputElement>('input', filter)!, chips = $$('[data-chip]', filter), items = $$('[data-item]'), groups = $$('[data-items]'), count = $('[data-count]', filter), empty = $('[data-none]');
  const run = () => {
    const q = input.value.trim().toLowerCase(), g = chips.find((c) => c.getAttribute('aria-pressed') === 'true')?.dataset.chip ?? 'all';
    let n = 0;
    items.forEach((x) => { const ok = (g === 'all' || x.dataset.group === g) && (!q || x.dataset.item!.includes(q)); x.hidden = !ok; if (ok) n++; });
    groups.forEach((x) => (x.hidden = !$('[data-item]:not([hidden])', x)));
    if (count) count.textContent = dig(n);
    if (empty) empty.hidden = n > 0;
    document.dispatchEvent(new CustomEvent('filtered'));
  };
  const press = (v: string) => { chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.chip === v))); run(); };
  input.addEventListener('input', run);
  chips.forEach((c) => c.addEventListener('click', () => press(c.dataset.chip!)));
  const want = new URLSearchParams(location.search).get('division')?.toLowerCase();
  const hit = want && chips.find((c) => c.dataset.chip!.toLowerCase() === want);
  if (hit) press(hit.dataset.chip!); else if (input.value) run();
}

if ($('[data-fx],[data-metal],[data-live]')) live(bn);
