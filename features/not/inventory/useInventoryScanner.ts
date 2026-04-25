import { useMutation } from "@tanstack/react-query";
import { ocrService } from "./ocrService";
import { toast } from "sonner";
import { scanEnhancementLevels } from "./ocr";

export function useInventoryScanner() {
  return useMutation({
    mutationFn: async (file: File) => {
      // 1. ocr.ts의 강화 수치 전용 스캔 함수 호출
      const levels = await scanEnhancementLevels(file);
      return levels; // number[] 반환
    },
    onSuccess: (data) => {
      if (data.length > 0) {
        toast.success(`${data.length}개의 강화 아이템을 찾아냈어요!`);
      } else {
        toast.error("강화 수치를 찾지 못했습니다. 이미지를 확인해 주세요.");
      }
    }
  });
}