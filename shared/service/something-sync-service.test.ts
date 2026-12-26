import { syncFromSomething, syncFromSnapshot } from "./something-sync-service";

const STATE = "state_table";
const PRICES = "prices_table";
const SEA = "sea_table";

const updates: Array<{ table: string; payload: Record<string, unknown> }> = [];
let insertError: { message: string } | null = null;

jest.mock("@/shared/service/supabase-server-client", () => {
  function builder(table: string) {
    const q: { op?: string; payload?: Record<string, unknown>; single?: boolean } = {};
    const resolve = () => {
      if (q.op === "insert") return { data: null, error: insertError };
      if (q.op === "update" && q.single && typeof q.payload?.last_fetched_at === "string") {
        return { data: { id: 1, last_payload: {} }, error: null };
      }
      return { data: null, error: null };
    };
    const b: Record<string, unknown> = {
      update(payload: Record<string, unknown>) {
        q.op = "update";
        q.payload = payload;
        updates.push({ table, payload });
        return b;
      },
      insert() { q.op = "insert"; return b; },
      upsert() { q.op = "upsert"; return b; },
      select() { if (!q.op) q.op = "select"; return b; },
      maybeSingle() { q.single = true; return b; },
      then(onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) {
        return Promise.resolve(resolve()).then(onFulfilled, onRejected);
      },
    };
    for (const m of ["eq", "neq", "or", "gte", "order", "limit"]) b[m] = () => b;
    return b;
  }
  return { supabaseServer: { from: (table: string) => builder(table) } };
});

const cfg = {
  apiUrl: "https://example.test/status",
  stateTable: STATE,
  pricesTable: PRICES,
  nameMap: { "물건": "item" },
  profileId: "profile",
};

function mockFetch(body: unknown) {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body });
}

const released = () =>
  updates.some((u) => u.table === STATE && u.payload.last_fetched_at === null && !("date_kst" in u.payload));

const runSomething = () => {
  mockFetch({ ok: true, items: [{ name: "물건", status: "100" }] });
  return syncFromSomething(cfg);
};

const runSnapshot = () => {
  mockFetch({
    ok: true,
    market: [
      { category: "공예품", items: [{ name: "물건", status: "100" }] },
      { category: "해역", items: [{ name: "바다", status: "open" }] },
    ],
  });
  return syncFromSnapshot({ craftConfig: cfg, seaNameMap: { "바다": "sea1" }, seaStatusTable: SEA });
};

beforeEach(() => {
  updates.length = 0;
  insertError = null;
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

describe.each([
  ["syncFromSomething", runSomething],
  ["syncFromSnapshot", runSnapshot],
])("%s", (_, run) => {
  it("가격 저장이 실패하면 갱신 제한을 푼다", async () => {
    insertError = { message: "db down" };
    const result = await run();
    expect(result).toMatchObject({ ok: false, error: "insert_failed" });
    expect(released()).toBe(true);
  });

  it("가격 저장이 성공하면 갱신 제한을 유지한다", async () => {
    const result = await run();
    expect(result).toMatchObject({ ok: true, changed: true });
    expect(released()).toBe(false);
  });
});
