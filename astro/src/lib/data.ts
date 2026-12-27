import districtsJson from '../data/districts.json';
import placesJson from '../data/places.json';
import nationJson from '../data/nation.json';
import leadersJson from '../data/leaders.json';
import jobsJson from '../data/jobs.json';
import newsJson from '../data/news.json';
import uniJson from '../data/universities.json';
import thanasJson from '../data/thanas.json';
import { slug } from './i18n';

/** Older spellings still used inside some records. */
const ALIAS: Record<string, string> = { Comilla: 'Cumilla', Barisal: 'Barishal', Nawabganj: 'Chapainawabganj', Jessore: 'Jashore' };
const canon = (d: string) => ALIAS[d] ?? d;

/** Thread colours, one per division. */
export const DIVISION_COLOR: Record<string, string> = {
  Dhaka: '#0b8457', Chattogram: '#d4213d', Rajshahi: '#3552ab', Khulna: '#e39a0b',
  Barishal: '#1498a6', Sylhet: '#d6478c', Rangpur: '#b5531c', Mymensingh: '#7b8c22',
};

export const districts: any[] = districtsJson.districts;
export const divisions = Object.entries(districtsJson.divisions as Record<string, any>).map(([name, v]) => ({
  ...v, name, color: DIVISION_COLOR[name], districts: districts.filter((d) => d.division === name),
}));
export const districtBy = new Map(districts.map((d) => [d.name, d]));

export const places = placesJson as any;
export const travel: any[] = places.travel.map((p: any) => ({ ...p, district: canon(p.district) }));
export const nation = nationJson as any;
export const leaders = leadersJson as any;
export const jobs: any[] = (['government', 'private'] as const).flatMap((category) => (jobsJson as any)[category].map((j: any) => ({ ...j, category })));
export const universities: any[] = (['public', 'private'] as const).flatMap((category) =>
  (uniJson as any)[category].map((u: any) => ({ ...u, category, district: canon(u.district) })));
export const newsAsOf: string = (newsJson as any).as_of;
export const news: any[] = [...(newsJson as any).items].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

/** Thanas by district; "Nawabganj" repeated Chapainawabganj's list, so it is folded in. */
export const thanas = Object.entries(thanasJson as Record<string, string[]>).filter(([d]) => d !== 'Nawabganj').map(([d, x]) => [canon(d), x]) as [string, string[]][];

export const paths = {
  district: (d: any) => 'district/' + slug(d.name),
  division: (n: string) => 'division/' + slug(n),
  travel: (p: any) => 'travel/' + slug(p.name),
  university: (u: any) => 'universities/' + slug(u.name),
  news: (x: any) => 'news/' + slug(x.title),
  sun: (d: any) => 'sunrise-sunset/' + slug(d.name),
};

/** Motif and cloth colour for each kind of destination. */
export const PLACE_STYLE: Record<string, [motif: string, cloth: string]> = {
  Beach: ['wave', 'marigold'], Island: ['boat', 'indigo'], Forest: ['leaf', 'green'], Nature: ['leaf', 'green'], Hills: ['hill', 'indigo'],
  Wetland: ['lotus', 'green'], Lake: ['fish', 'indigo'], Waterfall: ['fall', 'indigo'], Heritage: ['arch', 'red'],
  Architecture: ['arch', 'red'], Monument: ['flag', 'red'],
};
