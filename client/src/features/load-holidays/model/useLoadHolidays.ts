import { useEffect, useState } from 'react';
import {
  fetchHolidaysByYear,
  type HolidayRow,
} from '../../../entities/holiday';
import { devHolidaysLog } from '../lib/devHolidaysLog';

export function useLoadHolidays(year: number, countryCode: string) {
  const [holidayMap, setHolidayMap] = useState<Map<string, HolidayRow[]>>(
    () => new Map(),
  );

  useEffect(() => {
    // No AbortController: in dev, Strict Mode remounts and abort would mark the first
    // request as canceled in DevTools. A stale guard is enough for this hook.
    let cancelled = false;
    void (async () => {
      try {
        const m = await fetchHolidaysByYear(year, countryCode);
        if (cancelled) return;
        devHolidaysLog(year, countryCode, m);
        setHolidayMap(m);
      } catch {
        if (cancelled) return;
        setHolidayMap(new Map());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [year, countryCode]);

  return { holidayMap };
}
