import { useState } from 'react';

/** Local search state for task titles on the calendar page. */
export function useCalendarPageSearch() {
  const [search, setSearch] = useState('');
  return { search, setSearch };
}
