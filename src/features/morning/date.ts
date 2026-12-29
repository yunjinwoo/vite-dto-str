/** 날짜 계산은 모두 한국 시간 기준 YYYY-MM-DD 문자열로 해요. */

export function todayKST(): string {
  // sv-SE 로캘은 YYYY-MM-DD 형식으로 찍혀요.
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

function toUTCDate(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUTCDate(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

export function addDays(ymd: string, days: number): string {
  const dt = toUTCDate(ymd);
  dt.setUTCDate(dt.getUTCDate() + days);
  return fromUTCDate(dt);
}

/** 그 날짜가 들어 있는 주의 월요일 */
export function weekStart(ymd: string): string {
  const dow = toUTCDate(ymd).getUTCDay(); // 0=일
  const diff = dow === 0 ? -6 : 1 - dow;
  return addDays(ymd, diff);
}

const DOW = ["일", "월", "화", "수", "목", "금", "토"];

/** 12/29 (화) */
export function formatShort(ymd: string): string {
  const dt = toUTCDate(ymd);
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${mm}/${dd} (${DOW[dt.getUTCDay()]})`;
}

/** 2026년 12월 29일 화요일 */
export function formatLong(ymd: string): string {
  const dt = toUTCDate(ymd);
  return `${dt.getUTCFullYear()}년 ${dt.getUTCMonth() + 1}월 ${dt.getUTCDate()}일 ${DOW[dt.getUTCDay()]}요일`;
}
