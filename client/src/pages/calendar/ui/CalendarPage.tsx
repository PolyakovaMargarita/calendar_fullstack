import { Calendar } from '../../../widgets/calendar';
import { useCalendarPageSearch } from '../model';
import styles from './calendar-page.module.css';

/** Calendar page: search + grid widget. */
export function CalendarPage() {
  const { search, setSearch } = useCalendarPageSearch();

  return (
    <div className={styles.layout}>
      <div className={styles.top}>
        <input
          className={styles.search}
          type="search"
          placeholder="Search by title, e.g. meeting"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search tasks by title text"
          autoComplete="off"
        />
      </div>
      <Calendar search={search} />
    </div>
  );
}
