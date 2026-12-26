export function stripSomethingPrefix(name: string): string {
  return name.replace(/^[ꀀ-꒏]+\s*/, "").trim();
}

export function parsePriceFromStatus(status: string): number | null {
  const n = Number(status);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function kstToday(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

export const COOK_RESET_DAYS_KST = [1, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30];

export function kstDayOfMonth(): number {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).getUTCDate();
}

export function isCookResetDay(): boolean {
  return COOK_RESET_DAYS_KST.includes(kstDayOfMonth());
}

const MARKET_RESET_HOUR_KST = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

function gameDay(ms: number): Date {
  const shifted = ms + (9 - MARKET_RESET_HOUR_KST) * 60 * 60 * 1000;
  return new Date(Math.floor(shifted / DAY_MS) * DAY_MS);
}

function formatMonthDay(day: Date): string {
  return `${day.getUTCMonth() + 1}/${day.getUTCDate()}`;
}

export function formatDailyUpdateLabel(updatedAt: string, nowMs: number = Date.now()): string {
  const updatedDay = gameDay(new Date(updatedAt).getTime());
  const daysAgo = Math.round((gameDay(nowMs).getTime() - updatedDay.getTime()) / DAY_MS);

  if (daysAgo <= 0) return `오늘(${formatMonthDay(updatedDay)}) 갱신 완료`;
  if (daysAgo === 1) return `어제(${formatMonthDay(updatedDay)}) 갱신 완료`;
  return `${daysAgo}일 전 갱신`;
}

export function formatCookUpdateLabel(updatedAt: string, nowMs: number = Date.now()): string {
  const updatedDay = gameDay(new Date(updatedAt).getTime());
  let nextDay = new Date(updatedDay.getTime() + DAY_MS);
  while (!COOK_RESET_DAYS_KST.includes(nextDay.getUTCDate())) {
    nextDay = new Date(nextDay.getTime() + DAY_MS);
  }
  if (gameDay(nowMs) >= nextDay) return `${formatMonthDay(updatedDay)} 갱신 · 새 시세 대기 중`;
  return `${formatMonthDay(updatedDay)} 갱신 · 다음 갱신 ${formatMonthDay(nextDay)}`;
}

export function findOldestTime(isoTimes: string[]): string {
  return isoTimes.reduce((oldest, time) => (new Date(time) < new Date(oldest) ? time : oldest));
}
