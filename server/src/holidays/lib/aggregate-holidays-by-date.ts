import type { HolidayRowDto } from '../dto/holiday-row.dto';
import type { PublicHolidayRaw } from '../types/public-holiday-raw';
import { mapPublicHolidayToRow } from './map-public-holiday-to-row';

/**
 * Groups raw holidays by date, deduplicates by name+country, sorts per date.
 */
export function aggregateHolidaysByDate(
  list: PublicHolidayRaw[],
): Record<string, HolidayRowDto[]> {
  const byDate = new Map<string, HolidayRowDto[]>();

  for (const h of list) {
    const row = mapPublicHolidayToRow(h);
    const key = h.date;
    const arr = byDate.get(key) ?? [];
    if (
      !arr.some((x) => x.name === row.name && x.countryCode === row.countryCode)
    ) {
      arr.push(row);
    }
    byDate.set(key, arr);
  }

  for (const [k, arr] of byDate) {
    arr.sort((a, b) => {
      const c = a.countryCode.localeCompare(b.countryCode);
      if (c !== 0) return c;
      return a.name.localeCompare(b.name);
    });
    byDate.set(k, arr);
  }

  const out: Record<string, HolidayRowDto[]> = {};
  for (const [k, v] of byDate) {
    out[k] = v;
  }
  return out;
}
