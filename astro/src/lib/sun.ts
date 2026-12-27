/** Solar times, computed locally for any place and date. Shared by the build and the browser. */
export type SunTimes = Record<'First light' | 'Sunrise' | 'Golden hour ends' | 'Solar noon' | 'Golden hour begins' | 'Sunset' | 'Last light' | 'Day length', string>;
export const SUN_KEYS = ['First light', 'Sunrise', 'Golden hour ends', 'Solar noon', 'Golden hour begins', 'Sunset', 'Last light', 'Day length'] as const;

const rad = Math.PI / 180;
const mod = (a: number, b: number) => ((a % b) + b) % b;

/** A Date whose UTC fields read as Bangladesh wall-clock time (fixed UTC+06:00). */
export const dhaka = (at: Date | number = Date.now()) => new Date(+at + 6 * 3600e3);

export const hhmm = (h: number) => {
  const m = Math.round(mod(h, 24) * 60) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};

export function solar(lat: number, lon: number, wall: Date) {
  const n = Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate()) / 864e5 - 10957.5;
  const g = mod(357.529 + 0.98560028 * n, 360);
  const q = mod(280.459 + 0.98564736 * n, 360);
  const L = mod(q + 1.915 * Math.sin(g * rad) + 0.02 * Math.sin(2 * g * rad), 360);
  const eps = 23.439 - 0.00000036 * n;
  const ra = mod(Math.atan2(Math.cos(eps * rad) * Math.sin(L * rad), Math.cos(L * rad)) / rad, 360) / 15;
  const decl = Math.asin(Math.sin(eps * rad) * Math.sin(L * rad)) / rad;
  let eqt = mod(q / 15 - ra, 24);
  if (eqt > 12) eqt -= 24;
  const noon = 18 - lon / 15 - eqt;
  /** Hours from noon until the sun is `below` degrees under the horizon. */
  const half = (below: number) =>
    Math.acos((-Math.sin(below * rad) - Math.sin(decl * rad) * Math.sin(lat * rad)) / (Math.cos(decl * rad) * Math.cos(lat * rad))) / rad / 15;
  /** Sun altitude in degrees at a wall-clock hour. */
  const altitude = (h: number) =>
    Math.asin(Math.sin(lat * rad) * Math.sin(decl * rad) + Math.cos(lat * rad) * Math.cos(decl * rad) * Math.cos((h - noon) * 15 * rad)) / rad;
  return { noon, half, altitude };
}

export function sunTimes(lat: number, lon: number, wall: Date = dhaka()): SunTimes {
  const { noon, half } = solar(lat, lon, wall);
  const rise = half(0.833), civil = half(6), golden = half(-6);
  return {
    'First light': hhmm(noon - civil), Sunrise: hhmm(noon - rise), 'Golden hour ends': hhmm(noon - golden), 'Solar noon': hhmm(noon),
    'Golden hour begins': hhmm(noon + golden), Sunset: hhmm(noon + rise), 'Last light': hhmm(noon + civil), 'Day length': hhmm(rise * 2),
  };
}

/** Sun times on the 15th of each month. */
export const sunYear = (lat: number, lon: number, year: number) =>
  Array.from({ length: 12 }, (_, m) => sunTimes(lat, lon, new Date(Date.UTC(year, m, 15))));

/** Earliest and latest sunrise and sunset, and shortest and longest day, over a year. */
export function sunRange(lat: number, lon: number, year: number) {
  const all = Array.from({ length: 365 }, (_, i) => sunTimes(lat, lon, new Date(Date.UTC(year, 0, 1 + i))));
  const r = (k: keyof SunTimes) => { const v = all.map((x) => x[k]).sort(); return [v[0], v[v.length - 1]]; };
  return { rise: r('Sunrise'), set: r('Sunset'), len: r('Day length') };
}

export const ARC = { w: 720, h: 200, horizon: 140, k: 1.55 };
export const arcPoint = (alt: number, h: number) => [(h / 24) * ARC.w, ARC.horizon - alt * ARC.k * (alt < 0 ? 0.62 : 1)] as const;
export const arcPath = (s: ReturnType<typeof solar>) =>
  Array.from({ length: 97 }, (_, i) => { const [x, y] = arcPoint(s.altitude(i / 4), i / 4); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
