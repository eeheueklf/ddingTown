import * as Sentry from "@sentry/nextjs";
import { requestSomethingRefresh, toRefreshFailure } from "./something-refresh";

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
    expect(toRefreshFailure(result).kind).toBe("unauthorized");
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("fetch가 reject되면 network이고 Sentry로 보내지 않는다", async () => {
    jest.spyOn(global, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    const result = await requestSomethingRefresh(PATH);
    expect(toRefreshFailure(result).kind).toBe("network");
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("200인데 JSON 파싱이 실패하면 internal이고 Sentry로 보낸다", async () => {
    mockFetch("<html>oops</html>", 200);
    const result = await requestSomethingRefresh(PATH);
    expect(result.ok).toBe(false);
    expect(toRefreshFailure(result).kind).toBe("internal");
    expect(captureMessage).toHaveBeenCalledTimes(1);
  });

  it("500 insert_failed는 internal이고 Sentry로 보낸다", async () => {
    mockFetch(JSON.stringify({ ok: false, error: "insert_failed" }), 500);
    const result = await requestSomethingRefresh(PATH);
    expect(toRefreshFailure(result).kind).toBe("internal");
    expect(captureMessage).toHaveBeenCalledTimes(1);
  });

  it("502 HTML은 internal이다", async () => {
    mockFetch("<html>Bad Gateway</html>", 502);
    const result = await requestSomethingRefresh(PATH);
    expect(result.ok).toBe(false);
    expect(toRefreshFailure(result).kind).toBe("internal");
    expect(captureMessage).toHaveBeenCalledTimes(1);
  });

  it("upstream_503은 upstream이고 Sentry로 보내지 않는다", async () => {
    mockFetch(JSON.stringify({ ok: false, error: "upstream_503" }), 200);
    const result = await requestSomethingRefresh(PATH);
    expect(toRefreshFailure(result).kind).toBe("upstream");
    expect(captureMessage).not.toHaveBeenCalled();
  });

  it("모르는 코드는 기본 메시지를 쓰고 Sentry로 보내지 않는다", async () => {
    mockFetch(JSON.stringify({ ok: false, error: "something_new" }), 200);
    const result = await requestSomethingRefresh(PATH);
    expect(toRefreshFailure(result).message).toBe(
      toRefreshFailure({ ok: false, error: "upstream_503" }).message,
    );
    expect(captureMessage).not.toHaveBeenCalled();
  });
});
