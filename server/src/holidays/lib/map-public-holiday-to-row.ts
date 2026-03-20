import type { HolidayRowDto } from '../dto/holiday-row.dto';
import type { PublicHolidayRaw } from '../types/public-holiday-raw';

export function mapPublicHolidayToRow(h: PublicHolidayRaw): HolidayRowDto {
  const label = (h.localName || h.name).trim();
  return {
    name: label,
    countryCode: h.countryCode,
    englishName:
      h.name && h.localName && h.name !== h.localName ? h.name : undefined,
  };
}
