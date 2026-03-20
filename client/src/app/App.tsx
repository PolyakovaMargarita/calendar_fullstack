import { AppProviders } from './providers/AppProviders';
import { AppShell } from './ui/AppShell';
import { CalendarPage } from '../pages/calendar';

export default function App() {
  return (
    <AppProviders>
      <AppShell>
        <CalendarPage />
      </AppShell>
    </AppProviders>
  );
}
