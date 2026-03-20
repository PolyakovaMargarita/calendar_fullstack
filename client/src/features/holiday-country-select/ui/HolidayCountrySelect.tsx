import type { ChangeEvent } from 'react';
import { HOLIDAY_COUNTRY_OPTIONS } from '../../../shared/config';
import { getResolvedCountryCode } from '../../../shared/lib/user-country';
import styles from './holiday-country-select.module.css';

type Props = {
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
};

export function HolidayCountrySelect({ value, onChange }: Props) {
  return (
    <label className={styles.label}>
      Holidays:
      <select
        className={styles.select}
        value={value}
        onChange={onChange}
        aria-label="Country for public holidays"
      >
        <option value="AUTO">
          Auto (current: {getResolvedCountryCode()})
        </option>
        {HOLIDAY_COUNTRY_OPTIONS.map(({ code, label }) => (
          <option key={code} value={code}>
            {label} ({code})
          </option>
        ))}
      </select>
    </label>
  );
}
