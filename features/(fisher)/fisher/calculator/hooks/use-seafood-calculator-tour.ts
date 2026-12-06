"use client"

import type { DriveStep } from "driver.js";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { usePageTour } from "@/shared/hooks/use-page-tour";

const STEPS: DriveStep[] = [
  {
    element: "[data-tour='share']",
    popover: {
      title: "공유",
      description: "입력한 어패류와 T1/T2 수량을 링크로 복사해요. 링크를 연 사람은 같은 값으로 바로 계산할 수 있어요.",
      side: "bottom",
    },
  },
  {
    element: "[data-tour='stamina']",
    popover: {
      title: "어획 추천",
      description: "입력한 어패류와 T1/T2 수량을 그대로 가져가서, 어떤 어패류를 잡으면 좋을지 추천해줘요.",
      side: "bottom",
    },
  },
  {
    element: "[data-tour='daily']",
    popover: {
      title: "일일 어패류 추가",
      description: "보유 어패류는 지금 창고 재고라고 생각하고 입력해두세요. 매일 오늘 캔 어패류만 여기에 넣고 '재고에 추가'를 누르면 보유 어패류에 더해져요.",
      side: "right",
    },
  },
  {
    element: "[data-tour='t1-bulk']",
    popover: {
      title: "T1 텍스트 일괄 입력",
      description: "여기를 열고 보유 T1 수량 텍스트를 붙여넣으면 15칸이 한번에 채워져요.",
      side: "right",
    },
  },
  {
    element: "[data-tour='sub-prices']",
    popover: {
      title: "부재료 시세",
      description: "부재료 시세를 넣으면 재료비를 반영해서 이득이 되지 않는 레시피를 걸러줘요.",
      side: "right",
    },
  },
];

export function useSeafoodCalculatorTour() {
  return usePageTour(STORAGE_KEYS.SEAFOOD_CALCULATOR_TOUR_SEEN, () => ({
    steps: STEPS.filter((step) => document.querySelector(step.element as string)),
  }));
}
