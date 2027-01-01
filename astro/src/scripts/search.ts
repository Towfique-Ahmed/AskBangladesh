// Search runs in the browser over one small index per language.
export type Row = [title: string, sub: string, body: string, category: string, url: string];
const bn = document.documentElement.lang === 'bn';
let index: Promise<{ row: Row; title: string; hay: string }[]> | undefined;
const norm = (s: string) => s.trim().toLowerCase().replace(/['`]/g, '’').replace(/\s+/g, ' ');

export const loadIndex = () => (index ??= fetch(`/search-index/${bn ? 'bn' : 'en'}.json`).then((r) => r.json()).then((rows: Row[]) =>
  rows.map((row) => ({ row, title: norm(row[0]), hay: ' ' + norm(row.slice(0, 4).join(' ')) }))));

export async function find(query: string, limit: number): Promise<Row[]> {
  const q = norm(query);
  if (!q) return [];
  const terms = q.split(' ').filter((t) => t.length > 1);
  const hits: { row: Row; score: number }[] = [];
  for (const { row, title, hay } of await loadIndex()) {
    let score = title === q ? 200 : title.startsWith(q) ? 120 + (40 * q.length) / title.length : title.includes(q) ? 80 : 0;
    if (hay.includes(q)) score += 30;
    let every = true;
    for (const t of terms) {
      if (title.includes(t)) score += 20;
      if (hay.includes(' ' + t)) score += 10; else if (hay.includes(t)) score += 4; else every = false;
    }
    if (every && terms.length > 1) score += 40;
    if (score) hits.push({ row, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.row[0].localeCompare(b.row[0])).slice(0, limit).map((h) => h.row);
}

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function attach(box: HTMLElement) {
  const input = box.querySelector('input')!, list = box.querySelector<HTMLElement>('.hits')!;
  let cur = -1, run = 0;
  const show = (on: boolean) => { list.hidden = !on; input.setAttribute('aria-expanded', String(on)); if (!on) { cur = -1; input.removeAttribute('aria-activedescendant'); } };
  const update = async () => {
    const id = ++run, q = input.value;
    if (q.trim().length < 2) return show(false);
    const rows = await find(q, 8).catch(() => null);
    if (id !== run || !rows) return;
    list.innerHTML = rows.length ? rows.map((r, k) => `<a role="option" aria-selected="false" id="${input.id}-${k}" href="${esc(r[4])}"><b>${esc(r[0])}</b><span>${esc(r[3])}</span><span>${esc(r[1])}</span></a>`).join('') : `<p>${esc(box.dataset.empty!)}</p>`;
    cur = -1; show(true);
  };
  input.addEventListener('focus', () => { loadIndex().catch(() => {}); if (list.childElementCount && input.value.trim().length > 1) show(true); });
  input.addEventListener('input', update);
  input.addEventListener('keydown', (e) => {
    const opts = [...list.querySelectorAll<HTMLElement>('a')];
    if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); e.stopPropagation(); show(false); }
    // A search field uses Escape to clear itself, which would keep the dialog open.
    else if (e.key === 'Escape' && input.closest('dialog')) { e.preventDefault(); input.closest('dialog')!.close(); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !list.hidden && opts.length) {
      e.preventDefault();
      cur = e.key === 'ArrowDown' ? (cur + 1) % opts.length : (cur <= 0 ? opts.length : cur) - 1;
      opts.forEach((o, k) => o.setAttribute('aria-selected', String(k === cur)));
      opts[cur].scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', opts[cur].id);
    } else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); opts[cur].click(); }
  });
  document.addEventListener('click', (e) => { if (!box.contains(e.target as Node)) show(false); });
}
