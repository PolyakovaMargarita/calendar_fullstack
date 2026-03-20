import { useCallback, useMemo, useState } from 'react';
import { getMonthGrid, gridRange } from '../../../shared/lib/date';

/** Month navigation, grid cells, and date range for loading tasks. */
export function useCalendarMonth(initial = new Date()) {
  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth() + 1);

  const monthTitle = useMemo(() => {
    const d = new Date(year, month - 1, 1);
    return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }, [year, month]);

  const cells = useMemo(() => getMonthGrid(year, month), [year, month]);
  const range = useMemo(() => gridRange(cells), [cells]);

  const goToday = useCallback(() => {
    const t = new Date();
    setYear(t.getFullYear());
    setMonth(t.getMonth() + 1);
  }, []);

  const prevMonth = useCallback(() => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else setMonth((m) => m - 1);
  }, [month]);

  const nextMonth = useCallback(() => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else setMonth((m) => m + 1);
  }, [month]);

  return {
    year,
    month,
    monthTitle,
    cells,
    range,
    goToday,
    prevMonth,
    nextMonth,
  };
}
