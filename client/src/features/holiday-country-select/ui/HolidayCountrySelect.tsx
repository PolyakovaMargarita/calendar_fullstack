import { Dropdown } from "../../../shared/components/dropdown";
import { HOLIDAY_COUNTRY_OPTIONS } from "../../../shared/config";
import { getResolvedCountryCode } from "../../../shared/lib/user-country";
import styles from "./holiday-country-select.module.css";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function HolidayCountrySelect({ value, onChange }: Props) {
  return (
    <Dropdown
      className={styles.field}
      controlClassName={styles.control}
      triggerClassName={styles.trigger}
      label="Holidays:"
      value={value}
      onValueChange={onChange}
      aria-label="Country for public holidays"
      options={[
        {
          value: "AUTO",
          label: `Auto (current: ${getResolvedCountryCode()})`,
        },
        ...HOLIDAY_COUNTRY_OPTIONS.map(({ code, label }) => ({
          value: code,
          label: `${label} (${code})`,
        })),
      ]}
    />
  );
}
