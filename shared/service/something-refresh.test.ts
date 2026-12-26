import * as Sentry from "@sentry/nextjs";
import { classifyRefreshFailure, requestSomethingRefresh } from "./something-refresh";

jest.mock("@sentry/nextjs", () => ({ captureMessage: jest.fn() }));

const PATH = "/api/market/crafts/refresh";
const captureMessage = Sentry.captureMessage as jest.Mock;

function mockFetch(body: string, status: number) {
  jest.spyOn(global, "fetch").mockResolvedValue(new Response(body, { status }));
}

afterEach(() => {
  jest.restoreAllMocks();
  captureMessage.mockClear();
});

describe("requestSomethingRefresh", () => {
  it("200 정상 JSON은 그대로 돌려준다", async () => {
    mockFetch(JSON.stringify({ ok: true, changed: true, settled: false }), 200);
    const result = await requestSomethingRefresh(PATH);
    expect(result).toMatchObject({ ok: true, changed: true, settled: false });
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("401은 unauthorized로 분류한다", async () => {
    mockFetch(JSON.stringify({ ok: false, error: "unauthorized" }), 401);
    const result = await requestSomethingRefresh(PATH);
    expect(result.ok).toBe(false);
    expect(classifyRefreshFailure(result)).toBe("unauthorized");
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("fetch가 reject되면 network이고 Sentry로 보내지 않는다", async () => {
    jest.spyOn(global, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    const result = await requestSomethingRefresh(PATH);
    expect(classifyRefreshFailure(result)).toBe("network");
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("200인데 JSON 파싱이 실패하면 internal이고 Sentry로 보낸다", async () => {
    mockFetch("<html>oops</html>", 200);
    const result = await requestSomethingRefresh(PATH);
    expect(result.ok).toBe(false);
    expect(classifyRefreshFailure(result)).toBe("internal");
    expect(captureMessage).toHaveBeenCalledTimes(1);
  });

  it("200인데 본문이 null이면 throw하지 않고 internal이다", async () => {
    mockFetch("null", 200);
    const result = await requestSomethingRefresh(PATH);
    expect(result.ok).toBe(false);
    expect(classifyRefreshFailure(result)).toBe("internal");
    expect(captureMessage).toHaveBeenCalledTimes(1);
  });

  it("500 insert_failed는 internal이고 Sentry로 보낸다", async () => {
    mockFetch(JSON.stringify({ ok: false, error: "insert_failed" }), 500);
    const result = await requestSomethingRefresh(PATH);
    expect(classifyRefreshFailure(result)).toBe("internal");
    expect(captureMessage).toHaveBeenCalledTimes(1);
  });

  it("500 HTML은 internal이고 Sentry로 보낸다", async () => {
    mockFetch("<html>Internal Server Error</html>", 500);
    const result = await requestSomethingRefresh(PATH);
    expect(classifyRefreshFailure(result)).toBe("internal");
    expect(captureMessage).toHaveBeenCalledTimes(1);
  });

  it.each([502, 503, 504])("%d HTML은 upstream이고 Sentry로 보내지 않는다", async (status) => {
    mockFetch("<html>Gateway</html>", status);
    const result = await requestSomethingRefresh(PATH);
    expect(result.ok).toBe(false);
    expect(classifyRefreshFailure(result)).toBe("upstream");
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("upstream_503은 upstream이고 Sentry로 보내지 않는다", async () => {
    mockFetch(JSON.stringify({ ok: false, error: "upstream_503" }), 200);
    const result = await requestSomethingRefresh(PATH);
    expect(classifyRefreshFailure(result)).toBe("upstream");
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("모르는 코드는 기본(upstream) 분류이고 Sentry로 보내지 않는다", async () => {
    mockFetch(JSON.stringify({ ok: false, error: "something_new" }), 200);
    const result = await requestSomethingRefresh(PATH);
    expect(classifyRefreshFailure(result)).toBe("upstream");
    expect(captureMessage).not.toHaveBeenCalled();
  });
});
