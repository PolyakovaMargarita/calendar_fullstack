import { Injectable, Logger } from '@nestjs/common';
import { NAGER_BASE } from './nager.constants';

export interface HolidayRowDto {
  name: string;
  countryCode: string;
  englishName?: string;
}

interface NagerHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
}

@Injectable()
export class HolidaysService {
  private readonly logger = new Logger(HolidaysService.name);

  /**
   * Nager.Date public holidays for one country (ISO 3166-1 alpha-2).
   */
  async getByYear(
    year: number,
    countryCode: string,
  ): Promise<Record<string, HolidayRowDto[]>> {
    const url = `${NAGER_BASE}/PublicHolidays/${year}/${countryCode}`;
    let list: NagerHoliday[] = [];
    try {
      const res = await fetch(url);
      if (!res.ok) {
        this.logger.warn(`HTTP ${res.status} ${url}`);
        return {};
      }
      const data = (await res.json()) as NagerHoliday[];
      list = Array.isArray(data) ? data : [];
    } catch (e) {
      this.logger.warn(`${e instanceof Error ? e.message : e}`);
      return {};
    }

    const byDate = new Map<string, HolidayRowDto[]>();

    for (const h of list) {
      const label = (h.localName || h.name).trim();
      const row: HolidayRowDto = {
        name: label,
        countryCode: h.countryCode,
        englishName:
          h.name && h.localName && h.name !== h.localName ? h.name : undefined,
      };
      const key = h.date;
      const arr = byDate.get(key) ?? [];
      if (
        !arr.some(
          (x) => x.name === row.name && x.countryCode === row.countryCode,
        )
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
}
