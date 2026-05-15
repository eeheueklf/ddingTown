import { useState, useCallback } from "react";

// 공예 레시피 정의
const CRAFT_RECIPES = [
  {
    name: "흑진주 시계",
    pearl: "흑진주",
    shell: 7,
    recycles: { "금속 재활용품": 7, "합금 재활용품": 7, "섬유 재활용품": 7 },
    subs: { "흑요석": 16, "시계": 8 }
  },
  {
    name: "자개 부채",
    pearl: "보라빛 진주",
    shell: 5,
    recycles: { "합금 재활용품": 5, "합성수지 재활용품": 5 },
    subs: { "막대기": 64, "자수정 조각": 16 }
  },
  {
    name: "분홍 헤어핀",
    pearl: "분홍빛 진주",
    shell: 4,
    recycles: { "합성수지 재활용품": 3, "섬유 재활용품": 3 },
    subs: { "대나무": 64, "분홍 꽃잎": 16 }
  },
  {
    name: "자개 손거울",
    pearl: "청록빛 진주",
    shell: 3,
    recycles: { "합금 재활용품": 2, "플라스틱 재활용품": 2 },
    subs: { "유리판": 16 }
  },
  {
    name: "푸른 향수병",
    pearl: "푸른빛 진주",
    shell: 2,
    recycles: { "합성수지 재활용품": 1, "플라스틱 재활용품": 1 },
    subs: { "양동이": 8 }
  },
  {
    name: "조개껍데기 브로치",
    pearl: "노란빛 진주",
    shell: 1,
    recycles: { "금속 재활용품": 1 },
    subs: { "거미줄": 4 }
  }
];

// 쓰레기 -> 재활용품 변환 비율 (2개 -> 2개 이므로 사실상 1:1 비율)
const TRASH_TO_RECYCLE: Record<string, string> = {
  "캔": "금속 재활용품",
  "통조림": "합금 재활용품",
  "비닐봉지": "합성수지 재활용품",
  "페트병": "플라스틱 재활용품",
  "신발": "섬유 재활용품"
};

export interface CraftResult {
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  craftedItems: Record<string, number>;
  usedMaterials: Record<string, number>;
}

export function useCraftsCalculator() {
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [result, setResult] = useState<CraftResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const updateInventory = useCallback((item: string, amount: number) => {
    setInventory((prev) => ({
      ...prev,
      [item]: Math.max(0, amount),
    }));
  }, []);

  const resetInventory = useCallback(() => {
    setInventory({});
    setResult(null);
  }, []);

  const updatePrice = useCallback((item: string, price: number) => {
    setPrices((prev) => ({
      ...prev,
      [item]: Math.max(0, price),
    }));
  }, []);

  const runCalculation = useCallback(() => {
    setIsCalculating(true);

    // UX를 위해 약간의 지연시간을 줍니다 (계산 중 애니메이션 표시)
    setTimeout(() => {
      // 1. 계산을 위해 현재 인벤토리 복사
      const currentInv = { ...inventory };

      // 2. 쓰레기(기초 재료)를 재활용품으로 1:1 사전 변환 처리
      Object.entries(TRASH_TO_RECYCLE).forEach(([trash, recycle]) => {
        const trashAmount = currentInv[trash] || 0;
        if (trashAmount > 0) {
          currentInv[recycle] = (currentInv[recycle] || 0) + trashAmount;
          currentInv[trash] = 0; // 변환 완료 후 소진
        }
      });

      let totalRevenue = 0;
      let totalCost = 0;
      const craftedItems: Record<string, number> = {};
      const usedMaterials: Record<string, number> = {};

      // 3. 고가치 공예품부터 내림차순으로 탐욕 알고리즘 적용
      for (const recipe of CRAFT_RECIPES) {
        // 해당 공예품을 만들기 위한 최대 한계치 계산
        const maxByPearl = currentInv[recipe.pearl] || 0;
        const maxByShell = Math.floor((currentInv["깨진 조개껍데기"] || 0) / recipe.shell);
        
        let maxByRecycles = Infinity;
        for (const [mat, req] of Object.entries(recipe.recycles)) {
          const available = currentInv[mat] || 0;
          maxByRecycles = Math.min(maxByRecycles, Math.floor(available / req));
        }

        let maxBySubs = Infinity;
        for (const [sub, req] of Object.entries(recipe.subs)) {
          const available = currentInv[sub] || 0;
          maxBySubs = Math.min(maxBySubs, Math.floor(available / req));
        }

        // 모든 재료 조건 중 가장 적게 만들 수 있는 횟수가 최종 제작 가능 횟수
        const craftCount = Math.min(maxByPearl, maxByShell, maxByRecycles, maxBySubs);

        if (craftCount > 0) {
          craftedItems[recipe.name] = craftCount;

          // 인벤토리 차감 및 사용량 기록
          currentInv[recipe.pearl] -= craftCount;
          usedMaterials[recipe.pearl] = craftCount;

          currentInv["깨진 조개껍데기"] -= craftCount * recipe.shell;
          usedMaterials["깨진 조개껍데기"] = (usedMaterials["깨진 조개껍데기"] || 0) + (craftCount * recipe.shell);

          for (const [mat, req] of Object.entries(recipe.recycles)) {
            currentInv[mat] -= craftCount * req;
            usedMaterials[mat] = (usedMaterials[mat] || 0) + (craftCount * req);
          }

          for (const [sub, req] of Object.entries(recipe.subs)) {
            currentInv[sub] -= craftCount * req;
            usedMaterials[sub] = (usedMaterials[sub] || 0) + (craftCount * req);
            
            // 부재료의 가격이 입력되어 있다면 제작 비용(Cost)에 합산
            if (prices[sub]) {
              totalCost += craftCount * req * prices[sub];
            }
          }

          // 완제품 시세가 입력되어 있다면 매출(Revenue)에 합산
          if (prices[recipe.name]) {
            totalRevenue += craftCount * prices[recipe.name];
          }
        }
      }

      setResult({
        totalRevenue,
        totalCost,
        netProfit: totalRevenue - totalCost,
        craftedItems,
        usedMaterials
      });

      setIsCalculating(false);
    }, 400); // 0.4초 딜레이
  }, [inventory, prices]);

  return {
    inventory,
    updateInventory,
    resetInventory,
    prices,
    updatePrice,
    result,
    runCalculation,
    isCalculating,
  };
}