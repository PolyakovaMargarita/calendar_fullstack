/**
 * Neutral shape for a public holiday row from an external provider (e.g. Nager.Date).
 */
export interface PublicHolidayRaw {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
}
