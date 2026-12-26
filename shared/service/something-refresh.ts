import * as Sentry from "@sentry/nextjs";

export type SomethingRefreshResult = {
  ok: boolean;
  settled?: boolean;
  changed?: boolean;
  throttled?: boolean;
  error?: string;
  status?: number;
};

export type RefreshFailureKind = "unauthorized" | "network" | "upstream" | "internal";

const INTERNAL_ERRORS = new Set(["insert_failed", "state_missing"]);
const GATEWAY_STATUSES = new Set([502, 503, 504]);

export function classifyRefreshFailure(result: SomethingRefreshResult): RefreshFailureKind {
  const error = result.error ?? "";
  if (result.status === 401 || error === "unauthorized") return "unauthorized";
  if (error === "network") return "network";
  if (error === "bad_response" || error.startsWith("http_")) {
    return GATEWAY_STATUSES.has(result.status ?? 0) ? "upstream" : "internal";
  }
  if (INTERNAL_ERRORS.has(error)) return "internal";
  return "upstream";
}

function parseResult(body: unknown, res: Response): SomethingRefreshResult {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "bad_response", status: res.status };
  }
  const result = body as SomethingRefreshResult;
  if (res.ok) return result;
  return { ...result, ok: false, error: result.error ?? `http_${res.status}`, status: res.status };
}

export async function requestSomethingRefresh(path: string): Promise<SomethingRefreshResult> {
  let res: Response;
  try {
    res = await fetch(path, { method: "POST" });
  } catch {
    return { ok: false, error: "network" };
  }

  const body = await res.json().catch(() => null);
  const result = parseResult(body, res);

  if (!result.ok && classifyRefreshFailure(result) === "internal") {
    Sentry.captureMessage("SomeThing refresh failed", {
      level: "error",
      tags: { endpoint: path, error: result.error, status: String(res.status) },
    });
  }
  return result;
}
