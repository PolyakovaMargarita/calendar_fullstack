const STORAGE_KEY = 'calendar-holiday-country';

/** ISO code from localStorage, or null = “Auto” mode. */
export function readHolidayCountryOverride(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    const v = localStorage.getItem(STORAGE_KEY);
    if (!v || v === 'AUTO') return null;
    if (!/^[A-Za-z]{2}$/.test(v)) return null;
    return v.toUpperCase();
  } catch {
    return null;
  }
}

export function writeHolidayCountryOverride(code: string | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (!code) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    localStorage.setItem(STORAGE_KEY, code.toUpperCase());
  } catch {
    /* empty */
  }
}
