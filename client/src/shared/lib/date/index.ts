/** YYYY-MM-DD at local midnight */
export function formatYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse YYYY-MM-DD as a local calendar date (avoids UTC off-by-one). */
export function parseYMDLocal(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

export interface MonthCell {
  date: Date;
  inMonth: boolean;
}

/** Month grid Sun–Sat, no external calendar library */
export function getMonthGrid(year: number, month: number): MonthCell[] {
  const first = new Date(year, month - 1, 1);
  const last = new Date(year, month, 0);
  const daysInMonth = last.getDate();
  const startPad = first.getDay();
  const cells: MonthCell[] = [];

  for (let i = 0; i < startPad; i++) {
    const d = new Date(year, month - 1, 1 - (startPad - i));
    cells.push({ date: d, inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: new Date(year, month - 1, day), inMonth: true });
  }
  const tail = (7 - (cells.length % 7)) % 7;
  for (let i = 1; i <= tail; i++) {
    cells.push({ date: new Date(year, month, i), inMonth: false });
  }
  return cells;
}

/** First and last calendar day in the grid (including adjacent-month padding) */
export function gridRange(cells: MonthCell[]): { from: string; to: string } {
  if (cells.length === 0) {
    const t = new Date();
    const s = formatYMD(t);
    return { from: s, to: s };
  }
  const sorted = [...cells].sort((a, b) => a.date.getTime() - b.date.getTime());
  return {
    from: formatYMD(sorted[0].date),
    to: formatYMD(sorted[sorted.length - 1].date),
  };
}
