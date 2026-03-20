import { apiClient } from './client';
import { apiPaths } from './paths';
import type { HolidayRow } from './types/holiday';

/** Raw API response: date string → holiday rows. */
export async function requestHolidaysByYear(
  year: number,
  countryCode: string,
  signal?: AbortSignal,
): Promise<Record<string, HolidayRow[]>> {
  const { data } = await apiClient.get<Record<string, HolidayRow[]>>(
    apiPaths.holidays(year),
    {
      params: { country: countryCode },
      signal,
    },
  );
  return data;
}
