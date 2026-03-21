import { useCallback, useMemo, useState } from 'react';
import { getResolvedCountryCode } from '../../../shared/lib/user-country';
import {
  readHolidayCountryOverride,
  writeHolidayCountryOverride,
} from '../../../shared/lib/storage/holiday-country-preference';

export function useHolidayCountrySelect() {
  const [holidayCountryOverride, setHolidayCountryOverride] = useState<
    string | null
  >(() => readHolidayCountryOverride());

  const holidayCountry = useMemo(
    () => holidayCountryOverride ?? getResolvedCountryCode(),
    [holidayCountryOverride],
  );

  const selectValue = holidayCountryOverride ?? 'AUTO';

  const onHolidayCountryChange = useCallback((v: string) => {
    if (v === 'AUTO') {
      writeHolidayCountryOverride(null);
      setHolidayCountryOverride(null);
    } else {
      writeHolidayCountryOverride(v);
      setHolidayCountryOverride(v);
    }
  }, []);

  return {
    holidayCountryOverride,
    holidayCountry,
    selectValue,
    onHolidayCountryChange,
  };
}
