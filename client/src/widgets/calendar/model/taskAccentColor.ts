const PALETTE = ['#22c55e', '#eab308', '#f97316', '#3b82f6', '#a855f7'];

/** Stable accent color per task id (visual only — not labels/categories). */
export function taskAccentColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h + id.charCodeAt(i) * 17) % 997;
  }
  return PALETTE[h % PALETTE.length];
}
