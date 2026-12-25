/** Uttarayan (14 Jan) countdown for the home hero. */
export type UttarayanStatus = { festival: true } | { festival: false; d: number; h: number; m: number; s: number } | null;

const SHOW_DAYS_BEFORE = 45;

/** null = off-season (hide), festival = 14–15 Jan, otherwise time left until 14 Jan. */
export function uttarayanStatus(now: Date): UttarayanStatus {
  const y = now.getFullYear();
  if (now.getMonth() === 0 && (now.getDate() === 14 || now.getDate() === 15)) return { festival: true };
  const thisYear = new Date(y, 0, 14);
  const target = now < thisYear ? thisYear : new Date(y + 1, 0, 14);
  const secs = Math.floor((target.getTime() - now.getTime()) / 1000);
  if (secs > SHOW_DAYS_BEFORE * 86400) return null;
  return { festival: false, d: Math.floor(secs / 86400), h: Math.floor(secs / 3600) % 24, m: Math.floor(secs / 60) % 60, s: secs % 60 };
}
