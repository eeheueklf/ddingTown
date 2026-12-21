"use client"

import type { DriveStep } from "driver.js";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { usePageTour } from "@/shared/hooks/use-page-tour";

const STEPS: DriveStep[] = [
  {
    element: "[data-tour='view']",
    popover: {
      title: "보기 방식",
      description: "각인별 묶어 보기와 텍스트로 보기 중에서 고를 수 있어요.",
      side: "bottom",
    },
  },
  {
    element: "[data-tour='stones'] > :first-child",
    popover: {
      title: "각인 선택",
      description: "카드를 누르면 오른쪽 각인 비용 & 성공률 정보에 바로 반영돼요.",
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

export function useInscriptionPriceTour() {
  return usePageTour(STORAGE_KEYS.HUNTER_INSCRIPTION_PRICE_TOUR_SEEN, () => ({ steps: STEPS }));
}
