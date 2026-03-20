import type { PublicHolidayRaw } from '../types/public-holiday-raw';

export interface IPublicHolidayProvider {
  fetchHolidays(year: number, countryCode: string): Promise<PublicHolidayRaw[]>;
}
