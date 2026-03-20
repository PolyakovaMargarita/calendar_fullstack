import { Injectable, Logger } from '@nestjs/common';
import { NAGER_BASE } from '../nager.constants';
import type { IPublicHolidayProvider } from '../interfaces/public-holiday-provider.interface';
import type { PublicHolidayRaw } from '../types/public-holiday-raw';

/**
 * HTTP client for Nager.Date API v3 — fetch only, no business mapping.
 */
@Injectable()
export class NagerPublicHolidayProvider implements IPublicHolidayProvider {
  private readonly logger = new Logger(NagerPublicHolidayProvider.name);

  async fetchHolidays(
    year: number,
    countryCode: string,
  ): Promise<PublicHolidayRaw[]> {
    const url = `${NAGER_BASE}/PublicHolidays/${year}/${countryCode}`;
    try {
      const res = await fetch(url);
      if (!res.ok) {
        this.logger.warn(`HTTP ${res.status} ${url}`);
        return [];
      }
      const data = (await res.json()) as PublicHolidayRaw[];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      this.logger.warn(`${e instanceof Error ? e.message : e}`);
      return [];
    }
  }
}
