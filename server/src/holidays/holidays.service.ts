import { Inject, Injectable } from '@nestjs/common';
import type { HolidayRowDto } from './dto/holiday-row.dto';
import type { IPublicHolidayProvider } from './interfaces/public-holiday-provider.interface';
import { aggregateHolidaysByDate } from './lib/aggregate-holidays-by-date';
import { HOLIDAY_PROVIDER } from './tokens/holiday-provider.token';

export type { HolidayRowDto } from './dto/holiday-row.dto';

@Injectable()
export class HolidaysService {
  constructor(
    @Inject(HOLIDAY_PROVIDER)
    private readonly holidayProvider: IPublicHolidayProvider,
  ) {}

  /**
   * Public holidays for one country (ISO 3166-1 alpha-2), grouped by date.
   */
  async getByYear(
    year: number,
    countryCode: string,
  ): Promise<Record<string, HolidayRowDto[]>> {
    const list = await this.holidayProvider.fetchHolidays(year, countryCode);
    return aggregateHolidaysByDate(list);
  }
}
