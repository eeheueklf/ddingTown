import type { RefreshFailureKind } from "@/shared/service/something-refresh";

export const REFRESH_FAILURE_MESSAGES: Record<RefreshFailureKind, string> = {
  unauthorized: "로그인이 필요한 기능입니다.",
  network: "네트워크 연결을 확인해주세요.",
  upstream: "SomeThing에서 지금 불러올 수 없습니다. 20초 후에 시도해주세요",
  internal: "시세를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.",
};
