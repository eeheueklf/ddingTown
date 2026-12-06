"use client"

import { useCallback, useEffect, useRef } from "react";
import { driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";

type TourSetup = { steps: DriveStep[]; onEnd?: () => void };

export function usePageTour(storageKey: string, setup: () => TourSetup) {
  const setupRef = useRef(setup);

  useEffect(() => {
    setupRef.current = setup;
  }, [setup]);

  const start = useCallback(() => {
    const { steps, onEnd } = setupRef.current();
    const tour = driver({
      showProgress: true,
      progressText: "{{current}} / {{total}}",
      nextBtnText: "다음",
      prevBtnText: "이전",
      doneBtnText: "완료",
      steps,
      onDestroyed: (_element, _step, { reason }) => {
        onEnd?.();
        if (reason === "api") return;
        try { localStorage.setItem(storageKey, "true"); } catch {}
      },
    });
    tour.drive();
    return tour;
  }, [storageKey]);

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {
      return;
    }
    const tour = start();
    return () => tour.destroy();
  }, [storageKey, start]);

  return start;
}
