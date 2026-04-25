// hooks/useInventoryScanner.ts
import { useMutation } from "@tanstack/react-query";
import { scanEnhancementLevels } from "./ocr"; // 이름을 맞춰줍니다!
import { toast } from "sonner";

export function useInventoryScanner() {
  return useMutation({
    mutationFn: async (file: File) => {
      // 여기서 scanInventoryScreenshot 대신 scanEnhancementLevels를 호출합니다.
      const levels = await scanEnhancementLevels(file);
      return levels;
    },
    onSuccess: (data) => {
      console.log("최종 결과 확인:", data); //
    }
  });
}