import { districtBy, districts, divisions, jobs, leaders, nation, news, paths, places, travel, universities } from '../../lib/data';
import { i18n, type Lang } from '../../lib/i18n';
import tools from '../../data/tools.json';

export const getStaticPaths = () => [{ params: { lang: 'en' } }, { params: { lang: 'bn' } }];

export function GET({ params }: { params: { lang: Lang } }) {
  const i = i18n(params.lang), { t, l } = i, rows: string[][] = [];
  const add = (title: string, sub: string, body: string, cat: string, path: string) => rows.push([title, sub, body.replace(/\s+/g, ' ').slice(0, 260), cat, i.url(path)]);
  // Bengali rows carry the English name as well, so either spelling finds them.
  const both = (en: string) => (i.bn ? ' ' + en : '');
  const C = { d: l('District', 'জেলা'), v: l('Division', 'বিভাগ'), t: l('Travel', 'ভ্রমণ'), u: l('University', 'বিশ্ববিদ্যালয়'), m: l('Mountain', 'পাহাড়'), r: l('River', 'নদী'), tr: l('Transport', 'পরিবহন'),
    re: l('Religion', 'ধর্ম'), f: l('Festival', 'উৎসব'), g: l('Government', 'সরকার'), e: l('e-Service', 'ই-সেবা'), em: l('Emergency', 'জরুরি'), n: l('News', 'সংবাদ'), j: l('Job', 'চাকরি'), a: l('About Bangladesh', 'বাংলাদেশ পরিচিতি'), tool: l('Tool', 'টুল') };
  for (const d of districts) add(i.tf('%s District', i.name(d)), `${i.other(d)} · ${i.tf('%s Division', t(d.division))}`, i.f(d, 'famous') + both(d.famous), C.d, paths.district(d));
  for (const v of divisions) add(i.tf('%s Division', t(v.name)), `${i.n(v.districts.length)} ${t('districts')}`, i.compact(v.population) + both(v.name), C.v, paths.division(v.name));
  for (const p of travel) add(i.name(p), `${t(p.type)} · ${i.name(districtBy.get(p.district) ?? { name: p.district })} · ${i.season(p.best)}`, i.f(p, 'desc') + both(p.name + ' ' + p.type), C.t, paths.travel(p));
  for (const u of universities) add(i.name(u), `${u.short} · ${u.city}`, i.f(u, 'desc') + ' ' + u.name, C.u, paths.university(u));
  for (const m of places.mountains) add(m.name, `${i.n(m.height)} m · ${m.district}`, `${m.note} ${m.alt}`, C.m, 'mountains');
  for (const r of places.rivers) add(l(r.name + ' River', r.bn), `${i.other(r)} · ${i.n(r.length)} km`, r.note + both(r.name), C.r, 'rivers');
  for (const r of places.roads) add(`${r.code} ${t(r.name)}`, `${i.n(r.length)} ${t('km')}`, t(r.note) + both(r.name), C.tr, 'transport');
  for (const m of places.megaprojects) add(t(m.name), `${t('Opened')} ${i.d(m.opened)}`, t(m.note) + both(m.name), C.tr, 'transport');
  for (const m of places.transport) add(t(m.mode), i.d(m.fare), t(m.tip) + both(m.mode), C.tr, 'transport');
  for (const a of places.airports) add(t(a.name), `${a.code} · ${a.city}`, 'airport ' + a.name, C.tr, 'transport');
  for (const p of places.ports) add(t(p.name), t(p.type), t(p.note) + both(p.name), C.tr, 'transport');
  for (const r of nation.religions) add(t(r.name), `${i.d(r.share)}%`, `${t(r.note)} ${r.sites.map(t).join(', ')}` + both(r.name), C.re, 'religion');
  for (const f of nation.festivals) add(t(f.name), t(f.when), t(f.desc) + both(f.name), C.f, 'religion');
  for (const g of nation.government) add(t(g.office), t(g.seat), t(g.role) + both(g.office), C.g, 'government');
  for (const s of nation.eservices) add(t(s.name), new URL(s.url).host, `${t(s.desc)} ${s.name} ${s.url}`, C.e, 'government');
  for (const s of nation.emergency) add(`${i.d(s.number)}, ${t(s.service)}`, C.em, `${s.number} ${s.service} hotline`, C.em, 'government');
  for (const [k, p] of [['presidents', 'presidents'], ['prime_ministers', 'prime-ministers']]) for (const x of leaders[k]) add(x.name, `${x.role} · ${x.term}`, x.note, C.g, p);
  for (const n of news) add(i.f(n, 'title'), `${t(n.category)} · ${i.date(n.date)}`, i.f(n, 'summary') + both(n.title), C.n, paths.news(n));
  for (const j of jobs) add(j.title, `${j.org} · ${j.location}`, `${j.sector} ${j.qualification}`, C.j, 'jobs');
  for (const s of nation.symbols) add(s.item, s.value, 'national symbol', C.a, 'about');
  for (const f of nation.food) add(f.name, f.desc, 'food', C.a, 'about');
  for (const x of nation.timeline) add(x.year, x.event, 'history', C.a, 'about');
  for (const o of tools) add(t(o.name), t(o.desc), o.keywords.join(' ') + both(o.name), C.tool, o.url.replace(/^\//, ''));
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
