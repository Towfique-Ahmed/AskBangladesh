import { districts, divisions, news, newsAsOf, paths, travel, universities } from '../lib/data';
import { SITE } from '../lib/seo';

const base: [string, string, string][] = [
  ['', 'daily', '1.0'], ...['gold', 'sunrise-sunset', 'currency', 'news', 'time'].map((p) => [p, 'daily', '0.9'] as [string, string, string]),
  ...['map', 'districts', 'travel', 'universities', 'jobs'].map((p) => [p, 'monthly', '0.9'] as [string, string, string]),
  ...['geography', 'mountains', 'rivers', 'transport', 'religion', 'government', 'about'].map((p) => [p, 'monthly', '0.8'] as [string, string, string]),
  ...['presidents', 'prime-ministers', 'calendar', 'thana'].map((p) => [p, 'monthly', '0.7'] as [string, string, string]),
  ...['about-us', 'contact', 'privacy', 'terms'].map((p) => [p, 'yearly', '0.3'] as [string, string, string]),
  ...[...divisions.map((v) => paths.division(v.name)), ...districts.map(paths.district), ...travel.map(paths.travel), ...news.map(paths.news), ...universities.map(paths.university)].map((p) => [p, 'monthly', '0.7'] as [string, string, string]),
  ...districts.map((d) => [paths.sun(d), 'daily', '0.6'] as [string, string, string]),
];
export function GET() {
  const xml = ['', '/bn'].flatMap((pre) => base.map(([p, f, pr]) => `<url><loc>${SITE}${pre}${p ? '/' + p : pre ? '' : '/'}</loc><lastmod>${newsAsOf}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
}
