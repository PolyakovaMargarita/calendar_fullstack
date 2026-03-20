import type { NagerHoliday } from '../types';

/** Несколько стран → объединение праздников по дате (без дубликатов имён) */
const COUNTRY_CODES = [
  'US',
  'GB',
  'DE',
  'FR',
  'RU',
  'JP',
  'CN',
  'BR',
  'IN',
  'AU',
  'IT',
  'ES',
  'CA',
  'MX',
  'KR',
  'PL',
  'NL',
  'SE',
  'NO',
  'CH',
  'AT',
  'UA',
  'TR',
  'EG',
  'ZA',
] as const;

export type HolidayRow = { name: string; countryCode: string };

export async function fetchWorldHolidaysByYear(
  year: number,
): Promise<Map<string, HolidayRow[]>> {
  const results = await Promise.all(
    COUNTRY_CODES.map(async (code) => {
      const res = await fetch(
        `https://date.nager.at/api/v3/PublicHolidays/${year}/${code}`,
      );
      if (!res.ok) return [] as NagerHoliday[];
      return res.json() as Promise<NagerHoliday[]>;
    }),
  );

  const byDate = new Map<string, HolidayRow[]>();

  for (const list of results) {
    for (const h of list) {
      const key = h.date;
      const label = h.localName || h.name;
      const row: HolidayRow = { name: label, countryCode: h.countryCode };
      const arr = byDate.get(key) ?? [];
      if (!arr.some((x) => x.name === row.name && x.countryCode === row.countryCode)) {
        arr.push(row);
      }
      byDate.set(key, arr);
    }
  }

  for (const [k, arr] of byDate) {
    arr.sort((a, b) => a.name.localeCompare(b.name));
    byDate.set(k, arr);
  }

  return byDate;
}
