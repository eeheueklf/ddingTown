import { formatCookUpdateLabel, formatDailyUpdateLabel } from "./something";

const kst = (dateTime: string) => new Date(`${dateTime}+09:00`);

describe("formatDailyUpdateLabel", () => {
  it.each([
    ["2026-12-26T03:00:00", "2026-12-26T03:00:00", "오늘(12/26) 갱신 완료"],
    ["2026-12-26T03:03:00", "2026-12-26T14:00:00", "오늘(12/26) 갱신 완료"],
    ["2026-12-26T03:03:00", "2026-12-27T02:59:59", "오늘(12/26) 갱신 완료"],
    ["2026-12-26T03:03:00", "2026-12-27T03:00:00", "어제(12/26) 갱신 완료"],
    ["2026-12-26T03:03:00", "2026-12-28T02:59:59", "어제(12/26) 갱신 완료"],
    ["2026-12-26T03:03:00", "2026-12-28T03:00:00", "2일 전 갱신"],
    ["2026-12-26T02:59:59", "2026-12-26T03:00:00", "어제(12/25) 갱신 완료"],
    ["2026-12-31T03:03:00", "2027-01-01T03:00:00", "어제(12/31) 갱신 완료"],
  ])("%s 갱신, 현재 %s이면 %s", (updatedAt, now, expected) => {
    expect(formatDailyUpdateLabel(kst(updatedAt).toISOString(), kst(now).getTime())).toBe(expected);
  });
});

describe("formatCookUpdateLabel", () => {
  it.each([
    ["2026-12-24T03:04:00", "12/24 갱신 · 다음 갱신 12/27"],
    ["2026-12-27T02:59:59", "12/26 갱신 · 다음 갱신 12/27"],
    ["2026-12-30T03:04:00", "12/30 갱신 · 다음 갱신 1/1"],
    ["2027-02-27T03:04:00", "2/27 갱신 · 다음 갱신 3/1"],
    ["2026-12-01T03:04:00", "12/1 갱신 · 다음 갱신 12/3"],
  ])("%s 갱신이면 %s", (updatedAt, expected) => {
    expect(formatCookUpdateLabel(kst(updatedAt).toISOString())).toBe(expected);
  });
});
