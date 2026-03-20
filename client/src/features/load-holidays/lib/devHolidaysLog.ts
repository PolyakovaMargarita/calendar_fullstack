import type { HolidayRow } from '../../../entities/holiday';

const LOG = '[Holidays]';

/** Dev-only: console log and `window` sample for debugging. */
export function devHolidaysLog(
  year: number,
  countryCode: string,
  map: Map<string, HolidayRow[]>,
): void {
  if (!import.meta.env.DEV) return;

  const total = [...map.values()].reduce((a, arr) => a + arr.length, 0);
  console.log(
    LOG,
    `year ${year}, country ${countryCode}: ${map.size} dates, ${total} rows → /api/holidays/${year}?country=${countryCode}`,
  );

  if (typeof window === 'undefined') return;

  const flat: { date: string; country: string; name: string }[] = [];
  for (const [date, rows] of [...map.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    for (const r of rows) {
      flat.push({ date, country: r.countryCode, name: r.name });
    }
  }
  (window as unknown as { __HOLIDAYS_SAMPLE?: unknown }).__HOLIDAYS_SAMPLE =
    flat;
}
