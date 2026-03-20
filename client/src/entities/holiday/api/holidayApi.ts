import { requestHolidaysByYear } from '../../../shared/api/holidays';
import { holidaysRecordToMap } from '../lib/holidaysRecordToMap';
import type { HolidayRow } from '../model/types';

export async function fetchHolidaysByYear(
  year: number,
  countryCode: string,
  signal?: AbortSignal,
): Promise<Map<string, HolidayRow[]>> {
  const record = await requestHolidaysByYear(year, countryCode, signal);
  return holidaysRecordToMap(record);
}
