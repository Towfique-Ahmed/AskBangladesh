/** Values captured once per build, shown until the browser refreshes them. */
import { getGold, getRates } from './rates';
import { dhaka } from './sun';

export const rates = await getRates();
export const gold = await getGold(rates);
export const builtAt = new Date();
export const today = dhaka(builtAt);
