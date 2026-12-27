import seoJson from '../data/seo.json';
import type { I18n } from './i18n';

export const SITE = 'https://ask-bangladesh.com';
export const APP = 'AskBangladesh';
export const GA_ID = 'G-BE9C6F1KMW';
export const ADSENSE_ID = 'ca-pub-3937000731735176';

export type Crumb = { name: string; path?: string };
export type Seo = { title: string; description: string; type?: string; noindex?: boolean; crumbs?: Crumb[]; ld?: any[] };

export const pageSeo = (i: I18n, page: string): Seo => {
  const m = (seoJson as any)[page];
  return { title: i.t(m.title), description: i.t(m.description) };
};

/** The brand suffix is kept only while the title still fits in a result. */
export const fullTitle = (t: string) => { const s = t.includes(APP) ? t : `${t} | ${APP}`; return [...s].length > 60 ? t : s; };

export const trimMeta = (text: string, limit = 158) => {
  const s = text.trim().replace(/\s+/g, ' ');
  const c = [...s];
  if (c.length <= limit) return s;
  let cut = c.slice(0, limit).join('');
  const sp = cut.lastIndexOf(' ');
  if (sp > limit * 0.6) cut = cut.slice(0, sp);
  return cut.replace(/[ ,.;:-]+$/, '') + '…';
};

const ctx = { '@context': 'https://schema.org' };
export const abs = (i: I18n, path = '') => SITE + i.url(path);
const siteRef = { '@type': 'WebSite', '@id': SITE + '/#website' };

export const ld = {
  site: (i: I18n) => ({ ...ctx, '@type': 'WebSite', '@id': SITE + '/#website', name: APP, url: abs(i), description: 'Everything about Bangladesh, in one place', inLanguage: i.lang,
    potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: abs(i, 'search') + '?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } }),
  org: () => ({ ...ctx, '@type': 'Organization', '@id': SITE + '/#organization', name: APP, url: SITE + '/', description: 'Everything about Bangladesh, in one place',
    logo: { '@type': 'ImageObject', url: SITE + '/assets/og-image.png', width: 1200, height: 630 }, areaServed: { '@type': 'Country', name: 'Bangladesh' } }),
  crumbs: (i: I18n, c: Crumb[]) => ({ ...ctx, '@type': 'BreadcrumbList', itemListElement: c.map((x, k) => ({ '@type': 'ListItem', position: k + 1, name: x.name, ...(x.path !== undefined && { item: abs(i, x.path) }) })) }),
  faq: (qa: [string, string][]) => ({ ...ctx, '@type': 'FAQPage', mainEntity: qa.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }),
  list: (name: string, items: any[]) => ({ ...ctx, '@type': 'ItemList', name, numberOfItems: items.length, itemListElement: items.map((item, k) => ({ '@type': 'ListItem', position: k + 1, item })) }),
  links: (name: string, items: [string, string][]) => ({ ...ctx, '@type': 'ItemList', name, numberOfItems: items.length, itemListElement: items.map(([n, url], k) => ({ '@type': 'ListItem', position: k + 1, name: n, url })) }),
  app: (i: I18n, name: string, description: string, path: string) => ({ ...ctx, '@type': 'WebApplication', name, url: abs(i, path), description, applicationCategory: 'UtilityApplication', operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, inLanguage: i.lang, isPartOf: siteRef }),
  country: (i: I18n) => ({ ...ctx, '@type': 'Country', name: 'Bangladesh', alternateName: "People's Republic of Bangladesh", url: abs(i, 'about'),
    description: 'A South Asian country in the Ganges–Brahmaputra–Meghna delta, with 64 districts across 8 divisions.', geo: geo(23.685, 90.3563), containedInPlace: { '@type': 'Continent', name: 'Asia' } }),
  thing: (o: any) => ({ ...ctx, ...o }),
};
export const geo = (latitude: number, longitude: number) => ({ '@type': 'GeoCoordinates', latitude, longitude });
export const addr = (addressLocality?: string, more = {}) => ({ '@type': 'PostalAddress', ...(addressLocality && { addressLocality }), addressCountry: 'BD', ...more });
