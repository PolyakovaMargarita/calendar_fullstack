import type { HolidayRow } from '../model/types';

export function holidaysRecordToMap(
  data: Record<string, HolidayRow[]>,
): Map<string, HolidayRow[]> {
  const map = new Map<string, HolidayRow[]>();
  for (const [k, v] of Object.entries(data)) {
    map.set(k, v);
  }
  return map;
}
