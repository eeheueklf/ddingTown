import { fmtQty, formatDateTime, formatGold, formatNum, formatRelativeTime, formatSetRest, isToday } from "./format";

describe("숫자 표시", () => {
  it("formatNum은 반올림하고 천 단위 구분을 넣는다", () => {
    expect(formatNum(1234.5)).toBe("1,235");
  });

  it.each([[999, "999"], [1000, "1천"], [9999, "9천"], [123_456, "12만"], [12_345_678, "1,234만"]])("formatGold(%d) = %s", (value, expected) => {
    expect(formatGold(value)).toBe(expected);
  });

  it.each([[0, "0셋/0개"], [63.6, "1셋/0개"], [204, "3셋/12개"]])("formatSetRest(%d) = %s", (value, expected) => {
    expect(formatSetRest(value)).toBe(expected);
  });

  it.each([[0, "0개"], [63, "63개"], [64, "1셋"], [130, "2셋 2개"]])("fmtQty(%d) = %s", (value, expected) => {
    expect(fmtQty(value)).toBe(expected);
  });
});

describe("시간 표시", () => {
  beforeEach(() => jest.useFakeTimers().setSystemTime(new Date(2026, 11, 23, 17, 5)));
  afterEach(() => jest.useRealTimers());

  it.each([[0, "방금"], [3, "3분 전"], [125, "2시간 전"], [60 * 49, "2일 전"]])("formatRelativeTime: %d분 전 = %s", (minutes, expected) => {
    expect(formatRelativeTime(new Date(Date.now() - minutes * 60_000).toISOString())).toBe(expected);
  });

  it("formatDateTime과 isToday는 로컬 시간을 쓴다", () => {
    expect(formatDateTime(new Date(2026, 11, 23, 9, 7).toISOString())).toBe("26/12/23 09:07");
    expect(isToday(new Date(2026, 11, 23, 0, 1).toISOString())).toBe(true);
    expect(isToday(new Date(2026, 11, 22, 23, 59).toISOString())).toBe(false);
  });
});
