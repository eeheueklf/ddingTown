"use client"

import { flushSync } from "react-dom";
import type { DriveStep } from "driver.js";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { usePageTour } from "@/shared/hooks/use-page-tour";

type View = "grid" | "group" | "list";

const buildSteps = (showList: () => void): DriveStep[] => [
  {
    element: "[data-tour='view']",
    popover: {
      title: "보기 방식",
      description: "카드 보기, 각인별 묶어 보기, 목록 보기 중에서 고를 수 있어요.",
      side: "bottom",
    },
  },
  {
    element: "[data-tour='stones'] > :first-child",
    popover: {
      title: "시세 확인 & 제보",
      description: "카드를 누르면 가격 추이를 보고, 직접 시세를 제보할 수 있어요.",
      side: "right",
      onNextClick: (_element, _step, { driver }) => {
        showList();
        driver.moveNext();
      },
    },
  },
  {
    element: "[data-tour='engraving']",
    popover: {
      title: "목록 보기에서 각인 선택",
      description: "목록 보기에서 각인 이름을 누르면 오른쪽 각인 비용 & 성공률 정보에 바로 반영돼요.",
      side: "right",
    },
  },
  {
    element: "[data-tour='cost']",
    popover: {
      title: "각인 비용 계산",
      description: "현재 시세 기준으로 각인 비용과 성공률을 계산해줘요.",
      side: "left",
    },
  },
];

export function useInscriptionPriceTour(view: View, setView: (view: View) => void) {
  return usePageTour(STORAGE_KEYS.HUNTER_INSCRIPTION_PRICE_TOUR_SEEN, () => ({
    steps: buildSteps(() => flushSync(() => setView("list"))),
    onEnd: () => setView(view),
  }));
}
